import { useState } from 'react'
import { INSTANCE_LOADING_STATE, PayPalOneTimePaymentButton, usePayPal } from '@paypal/react-paypal-js/sdk-v6'
import type { LiniaCarro, Resultat } from '../tipus'

type Props = {
  linies: LiniaCarro[]
  onPagat: (resultat: Resultat) => void
}

/** El botó de PayPal: crea la comanda amb el carro i, quan el client accepta, la cobra */
export function BotoPayPal({ linies, onPagat }: Props) {
  const { loadingStatus } = usePayPal()
  const [missatge, setMissatge] = useState('')

  // 1. En prémer el botó: enviem el carro al NOSTRE servidor, que crea la comanda a PayPal
  async function creaComanda() {
    setMissatge('')
    const resposta = await fetch('/api/comanda', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ linies }),
    })
    const dades = await resposta.json()
    if (!resposta.ok) {
      setMissatge(`No s'ha pogut crear la comanda: ${dades.error}`)
      throw new Error(dades.error)
    }
    return { orderId: dades.orderId as string }
  }

  // 2. El client ha acceptat a la finestra de PayPal: demanem al servidor que cobri
  async function cobra({ orderId }: { orderId: string }) {
    const resposta = await fetch(`/api/comanda/${orderId}/capturar`, { method: 'POST' })
    const dades = await resposta.json()
    if (!resposta.ok) {
      setMissatge(`No s'ha pogut cobrar: ${dades.error}`)
      throw new Error(dades.error)
    }
    onPagat(dades)
  }

  if (loadingStatus === INSTANCE_LOADING_STATE.PENDING) return <p className="pista">Carregant PayPal…</p>
  if (loadingStatus === INSTANCE_LOADING_STATE.REJECTED) {
    return <p className="error">No s'ha pogut carregar PayPal. Revisa el Client ID del .env.</p>
  }

  return (
    <div className="pagament">
      <PayPalOneTimePaymentButton
        type="pay"
        createOrder={creaComanda}
        onApprove={cobra}
        onCancel={() => setMissatge("Has cancel·lat el pagament. No s'ha cobrat res i el carro continua aquí.")}
        onError={() => setMissatge((m) => m || 'Hi ha hagut un error amb el pagament.')}
      />
      {missatge && <p className="avis">{missatge}</p>}
    </div>
  )
}
