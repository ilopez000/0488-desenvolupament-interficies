import express from 'express'

const CLIENT_ID = process.env.PAYPAL_CLIENT_ID ?? ''
const SECRET = process.env.PAYPAL_CLIENT_SECRET ?? ''

// Sempre la SANDBOX: amb aquesta adreça és impossible cobrar de debò
const PAYPAL = 'https://api-m.sandbox.paypal.com'

if (!CLIENT_ID || !SECRET) {
  console.error('Falten PAYPAL_CLIENT_ID i PAYPAL_CLIENT_SECRET al fitxer .env')
  process.exit(1)
}

// El preu el decideix SEMPRE el servidor
const PRODUCTE = { nom: 'Samarreta DAM2', preu: '15.00' }

// 1. Demanar a PayPal un permís temporal (access token) amb el Client ID i el secret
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

// Fer una petició a l'API de PayPal amb el token
async function paypal(ruta, cos) {
  const resposta = await fetch(`${PAYPAL}${ruta}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${await token()}`,
      'Content-Type': 'application/json',
    },
    body: cos ? JSON.stringify(cos) : undefined,
  })
  const dades = await resposta.json()
  if (!resposta.ok) throw new Error(dades.details?.[0]?.description ?? dades.message)
  return dades
}

const app = express()

// 2. La web demana el Client ID (és públic: el secret no surt mai d'aquí)
app.get('/api/config', (_req, res) => {
  res.json({ clientId: CLIENT_ID })
})

// 3. Crear la comanda a PayPal i retornar-ne l'id
app.post('/api/comanda', async (_req, res) => {
  try {
    const comanda = await paypal('/v2/checkout/orders', {
      intent: 'CAPTURE',
      purchase_units: [
        {
          description: PRODUCTE.nom,
          amount: { currency_code: 'EUR', value: PRODUCTE.preu },
        },
      ],
    })
    res.json({ orderId: comanda.id })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// 4. El client ja ha dit que sí: cobrem (capturem) la comanda
app.post('/api/comanda/:id/capturar', async (req, res) => {
  try {
    const comanda = await paypal(`/v2/checkout/orders/${req.params.id}/capture`)
    const captura = comanda.purchase_units[0].payments.captures[0]
    res.json({
      pagat: captura.status === 'COMPLETED',
      import: captura.amount.value,
      correu: comanda.payer?.email_address ?? null,
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

app.listen(3001, () => console.log('Servidor escoltant a http://localhost:3001'))
