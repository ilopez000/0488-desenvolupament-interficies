import { useMemo, useState } from 'react'
import {
  INSTANCE_LOADING_STATE,
  PayPalOneTimePaymentButton,
  PayPalProvider,
  usePayPal,
} from '@paypal/react-paypal-js/sdk-v6'

type Resultat = { pagat: boolean; import: string; correu: string | null }

// 1. El Client ID ens el dona el nostre servidor (el secret no surt mai d'allà)
async function demanaClientId() {
  const resposta = await fetch('/api/config')
  const dades = await resposta.json()
  return dades.clientId as string
}

export default function App() {
  const clientId = useMemo(() => demanaClientId(), [])

  // 2. El proveïdor carrega l'SDK de PayPal per a tota la web
  return (
    <PayPalProvider
      clientId={clientId}
      environment="sandbox"
      components={['paypal-payments']}
      pageType="checkout"
    >
      <Botiga />
    </PayPalProvider>
  )
}

function Botiga() {
  const { loadingStatus } = usePayPal()
  const [resultat, setResultat] = useState<Resultat | null>(null)
  const [missatge, setMissatge] = useState('')

  // 3. Quan es prem el botó: el NOSTRE servidor crea la comanda a PayPal
  async function creaComanda() {
    setMissatge('')
    const resposta = await fetch('/api/comanda', { method: 'POST' })
    const dades = await resposta.json()
    if (!resposta.ok) {
      setMissatge(`El servidor no ha pogut crear la comanda: ${dades.error}`)
      throw new Error(dades.error)
    }
    return { orderId: dades.orderId as string }
  }

  // 4. El client ha acceptat a PayPal: demanem al servidor que cobri
  async function cobra({ orderId }: { orderId: string }) {
    const resposta = await fetch(`/api/comanda/${orderId}/capturar`, { method: 'POST' })
    const dades = await resposta.json()
    if (!resposta.ok) {
      setMissatge(`No s'ha pogut cobrar: ${dades.error}`)
      throw new Error(dades.error)
    }
    setResultat(dades)
  }

  return (
    <main>
      <h1>Botiga DAM2</h1>
      <article>
        <h2>Samarreta DAM2</h2>
        <p className="preu">15,00 €</p>

        {loadingStatus === INSTANCE_LOADING_STATE.PENDING && <p>Carregant PayPal…</p>}
        {loadingStatus === INSTANCE_LOADING_STATE.REJECTED && (
          <p className="error">No s'ha pogut carregar PayPal. Revisa el Client ID del .env.</p>
        )}
        {loadingStatus === INSTANCE_LOADING_STATE.RESOLVED && !resultat && (
          <PayPalOneTimePaymentButton
            createOrder={creaComanda}
            onApprove={cobra}
            onCancel={() => setMissatge("Has cancel·lat el pagament. No s'ha cobrat res.")}
            onError={() => setMissatge((m) => m || 'Hi ha hagut un error amb el pagament.')}
          />
        )}

        {resultat?.pagat && (
          <p className="ok">
            Pagament confirmat: {resultat.import} €
            {resultat.correu && <> · pagat per {resultat.correu}</>}
          </p>
        )}
        {resultat && !resultat.pagat && <p className="error">El pagament no s'ha completat.</p>}
      </article>
      {missatge && <p className="avis">{missatge}</p>}
      <p className="pista">Paga amb el compte personal de proves de la sandbox (…@personal.example.com).</p>
    </main>
  )
}
