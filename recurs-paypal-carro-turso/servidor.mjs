import express from 'express'
import { EN_LINIA } from './bd/connexio.mjs'
import {
  desaComanda,
  llegeixComanda,
  llegeixComandes,
  llegeixProductes,
  llegeixProductesPerId,
  marcaPagada,
} from './bd/consultes.mjs'

// ─── 1. Configuració ─────────────────────────────────────────────────────────
// Les claus de l'app de la sandbox de PayPal surten del fitxer .env
const CLIENT_ID = process.env.PAYPAL_CLIENT_ID ?? ''
const SECRET = process.env.PAYPAL_CLIENT_SECRET ?? ''

// Sempre la SANDBOX: amb aquesta adreça és impossible cobrar de debò
const PAYPAL = 'https://api-m.sandbox.paypal.com'

if (!CLIENT_ID || !SECRET) {
  console.error('Falten PAYPAL_CLIENT_ID i PAYPAL_CLIENT_SECRET al fitxer .env')
  process.exit(1)
}

// ─── 2. Regles de la botiga ──────────────────────────────────────────────────
// El catàleg ja NO és aquí: és a la base de dades (taula productes)
const MAX_UNITATS = 10

// PayPal vol els imports com a text, amb punt i dos decimals: 1500 → '15.00'
const aText = (centims) => (centims / 100).toFixed(2)
// I al revés, per tornar-los a la web en cèntims: '15.00' → 1500
const aCentims = (text) => Math.round(Number(text) * 100)

// ─── 3. Parlar amb PayPal ────────────────────────────────────────────────────
// 3a. Demanar un permís temporal (access token) amb el Client ID i el secret
async function token() {
  const resposta = await fetch(`${PAYPAL}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      Authorization: 'Basic ' + Buffer.from(`${CLIENT_ID}:${SECRET}`).toString('base64'),
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  })
  const dades = await resposta.json()
  if (!resposta.ok) throw new Error(dades.error_description ?? 'PayPal no ens dona el token')
  return dades.access_token
}

// 3b. Fer una petició POST a l'API de PayPal amb el token
async function paypal(ruta, cos) {
  const resposta = await fetch(`${PAYPAL}${ruta}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${await token()}`,
      'Content-Type': 'application/json',
      // Volem la resposta completa (amb els articles), no la versió curta
      Prefer: 'return=representation',
    },
    body: cos ? JSON.stringify(cos) : undefined,
  })
  const dades = await resposta.json()
  if (!resposta.ok) throw new Error(dades.details?.[0]?.description ?? dades.message)
  return dades
}

// ─── 4. Comprovar el carro que envia la web ──────────────────────────────────
// Un error «del client»: 400 = dades mal enviades, 404 = no existeix, 409 = conflicte
function errorDelClient(missatge, status = 400) {
  const error = new Error(missatge)
  error.status = status
  return error
}

// Rep [{ id, quantitat }, ...] i retorna [{ producte, quantitat }, ...] amb el producte de la BD
async function comprovaCarro(linies) {
  if (!Array.isArray(linies) || linies.length === 0) throw errorDelClient('El carro és buit')

  // Una sola consulta per a tots els productes del carro
  const productes = await llegeixProductesPerId(linies.map((linia) => String(linia.id)))

  return linies.map((linia) => {
    const producte = productes.find((p) => p.id === linia.id)
    if (!producte) throw errorDelClient(`Producte desconegut: ${linia.id}`)

    const quantitat = linia.quantitat
    if (!Number.isInteger(quantitat) || quantitat < 1 || quantitat > MAX_UNITATS) {
      throw errorDelClient(`Quantitat no vàlida per a ${producte.nom}`)
    }
    // Nou: no podem vendre més unitats de les que hi ha al magatzem
    if (quantitat > producte.estoc) {
      throw errorDelClient(`Només queden ${producte.estoc} unitats de ${producte.nom}`, 409)
    }
    return { producte, quantitat }
  })
}

// ─── 5. Les rutes de la nostra API ───────────────────────────────────────────
const app = express()
app.use(express.json()) // Perquè req.body tingui el JSON que envia la web

// 5a. El Client ID (és públic: el secret no surt mai d'aquí) i quina BD fem servir
app.get('/api/config', (_req, res) => {
  res.json({ clientId: CLIENT_ID, bd: EN_LINIA ? 'Turso (en línia)' : 'Fitxer local' })
})

// 5b. El catàleg, ara llegit de la base de dades
app.get('/api/productes', async (_req, res) => {
  res.json(await llegeixProductes())
})

// 5c. Rebre el carro, comprovar-lo, crear l'ordre a PayPal i DESAR la comanda
app.post('/api/comanda', async (req, res) => {
  const articles = await comprovaCarro(req.body?.linies)
  const total = articles.reduce((suma, a) => suma + a.producte.preu * a.quantitat, 0)

  const ordre = await paypal('/v2/checkout/orders', {
    intent: 'CAPTURE',
    purchase_units: [
      {
        description: 'Compra a la Botiga DAM2',
        // El total i el desglossament han de quadrar amb la suma dels articles
        amount: {
          currency_code: 'EUR',
          value: aText(total),
          breakdown: { item_total: { currency_code: 'EUR', value: aText(total) } },
        },
        items: articles.map(({ producte, quantitat }) => ({
          name: producte.nom,
          sku: producte.id,
          quantity: String(quantitat),
          unit_amount: { currency_code: 'EUR', value: aText(producte.preu) },
        })),
      },
    ],
  })

  // Nou: la comanda queda apuntada a la BD amb l'estat CREADA
  await desaComanda(ordre.id, total, articles)
  res.json({ orderId: ordre.id })
})

// 5d. El client ja ha dit que sí a PayPal: comprovem, cobrem i marquem PAGADA
app.post('/api/comanda/:id/capturar', async (req, res) => {
  const paypalId = req.params.id

  // Abans de cobrar: la comanda ha de ser nostra, pendent i amb estoc suficient
  const comanda = await llegeixComanda(paypalId)
  if (!comanda) throw errorDelClient('Aquesta comanda no és a la base de dades', 404)
  if (comanda.estat === 'PAGADA') throw errorDelClient('Aquesta comanda ja està pagada', 409)
  const sensEstoc = comanda.linies.find((linia) => linia.quantitat > linia.estoc)
  if (sensEstoc) throw errorDelClient(`Ja no queda prou estoc de ${sensEstoc.nom}`, 409)

  const ordre = await paypal(`/v2/checkout/orders/${encodeURIComponent(paypalId)}/capture`)
  const unitat = ordre.purchase_units[0]
  const captura = unitat.payments.captures[0]
  const pagat = captura.status === 'COMPLETED'
  const correu = ordre.payer?.email_address ?? null

  // Nou: si s'ha cobrat, ho apuntem a la BD i restem l'estoc
  if (pagat) await marcaPagada(paypalId, { idCaptura: captura.id, correu }, comanda.linies)

  res.json({
    pagat,
    numComanda: comanda.id,
    idCaptura: captura.id,
    import: aCentims(captura.amount.value),
    correu,
    linies: (unitat.items ?? []).map((article) => ({
      nom: article.name,
      quantitat: Number(article.quantity),
      import: aCentims(article.unit_amount.value) * Number(article.quantity),
    })),
  })
})

// 5e. Nou: l'historial de comandes (les últimes 20) amb les seves línies
app.get('/api/comandes', async (_req, res) => {
  res.json(await llegeixComandes())
})

// ─── 6. Si alguna ruta falla, la web rep el motiu en JSON ────────────────────
app.use((error, _req, res, _next) => {
  console.error(error.message)
  res.status(error.status ?? 500).json({ error: error.message })
})

app.listen(3001, () => {
  console.log('Servidor escoltant a http://localhost:3001')
  console.log(`Base de dades: ${EN_LINIA ? 'Turso (en línia)' : 'fitxer local botiga-local.db'}`)
})
