import express from 'express'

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

// ─── 2. El catàleg ───────────────────────────────────────────────────────────
// És del SERVIDOR: d'aquí surten els noms i, sobretot, els preus (en cèntims)
const CATALEG = [
  { id: 'samarreta', nom: 'Samarreta DAM2', descripcio: 'Cotó orgànic amb el logo del cicle', preu: 1500, emoji: '👕' },
  { id: 'dessuadora', nom: 'Dessuadora Prat FP', descripcio: 'Amb caputxa i butxaca davantera', preu: 3200, emoji: '🧥' },
  { id: 'tassa', nom: 'Tassa «A la meva màquina funciona»', descripcio: 'Ceràmica, 350 ml', preu: 900, emoji: '☕' },
  { id: 'gorra', nom: 'Gorra DAM2', descripcio: 'Talla única, ajustable', preu: 1200, emoji: '🧢' },
  { id: 'adhesius', nom: "Paquet d'adhesius", descripcio: 'React, TypeScript, Vite i Node', preu: 400, emoji: '🏷️' },
  { id: 'motxilla', nom: 'Motxilla per al portàtil', descripcio: 'Fins a 15,6 polzades', preu: 2800, emoji: '🎒' },
]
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
// Un error «del client» (dades mal enviades): el servidor respondrà amb un 400
function errorDelClient(missatge) {
  const error = new Error(missatge)
  error.status = 400
  return error
}

// Rep [{ id, quantitat }, ...] i retorna [{ producte, quantitat }, ...] amb el producte del CATÀLEG
function comprovaCarro(linies) {
  if (!Array.isArray(linies) || linies.length === 0) throw errorDelClient('El carro és buit')

  return linies.map((linia) => {
    const producte = CATALEG.find((p) => p.id === linia.id)
    if (!producte) throw errorDelClient(`Producte desconegut: ${linia.id}`)

    const quantitat = linia.quantitat
    if (!Number.isInteger(quantitat) || quantitat < 1 || quantitat > MAX_UNITATS) {
      throw errorDelClient(`Quantitat no vàlida per a ${producte.nom}`)
    }
    return { producte, quantitat }
  })
}

// ─── 5. Les rutes de la nostra API ───────────────────────────────────────────
const app = express()
app.use(express.json()) // Perquè req.body tingui el JSON que envia la web

// 5a. El Client ID (és públic: el secret no surt mai d'aquí)
app.get('/api/config', (_req, res) => {
  res.json({ clientId: CLIENT_ID })
})

// 5b. El catàleg
app.get('/api/productes', (_req, res) => {
  res.json(CATALEG)
})

// 5c. Rebre el carro, comprovar-lo i crear la comanda (order) a PayPal
app.post('/api/comanda', async (req, res) => {
  const articles = comprovaCarro(req.body?.linies)
  const total = articles.reduce((suma, a) => suma + a.producte.preu * a.quantitat, 0)

  const comanda = await paypal('/v2/checkout/orders', {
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
  res.json({ orderId: comanda.id })
})

// 5d. El client ja ha dit que sí a PayPal: cobrem (capturem) la comanda
app.post('/api/comanda/:id/capturar', async (req, res) => {
  const comanda = await paypal(`/v2/checkout/orders/${encodeURIComponent(req.params.id)}/capture`)
  const unitat = comanda.purchase_units[0]
  const captura = unitat.payments.captures[0]

  res.json({
    pagat: captura.status === 'COMPLETED',
    idCaptura: captura.id,
    import: aCentims(captura.amount.value),
    correu: comanda.payer?.email_address ?? null,
    linies: (unitat.items ?? []).map((article) => ({
      nom: article.name,
      quantitat: Number(article.quantity),
      import: aCentims(article.unit_amount.value) * Number(article.quantity),
    })),
  })
})

// ─── 6. Si alguna ruta falla, la web rep el motiu en JSON ────────────────────
app.use((error, _req, res, _next) => {
  console.error(error.message)
  res.status(error.status ?? 500).json({ error: error.message })
})

app.listen(3001, () => console.log('Servidor escoltant a http://localhost:3001'))
