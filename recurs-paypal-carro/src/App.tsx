import { useEffect, useMemo, useState } from 'react'
import { PayPalProvider } from '@paypal/react-paypal-js/sdk-v6'
import { BotoPayPal } from './components/BotoPayPal'
import { Carro } from './components/Carro'
import { Rebut } from './components/Rebut'
import { TargetaProducte } from './components/TargetaProducte'
import type { Producte, Resultat } from './tipus'
import { useCarro } from './useCarro'

/** El Client ID de PayPal ens el dona el nostre servidor (el secret no surt mai d'allà) */
async function demanaClientId() {
  const resposta = await fetch('/api/config')
  const dades = (await resposta.json()) as { clientId: string }
  return dades.clientId
}

export default function App() {
  // Es demana una sola vegada; PayPalProvider accepta directament la promesa
  const clientId = useMemo(() => demanaClientId(), [])

  // El proveïdor carrega l'SDK de PayPal una vegada per a tota la web
  return (
    <PayPalProvider clientId={clientId} environment="sandbox" components={['paypal-payments']} pageType="checkout">
      <Botiga />
    </PayPalProvider>
  )
}

function Botiga() {
  const carro = useCarro()
  const [productes, setProductes] = useState<Producte[]>([])
  const [error, setError] = useState('')
  const [resultat, setResultat] = useState<Resultat | null>(null)

  // En arrencar, demanem el catàleg (noms i preus) al NOSTRE servidor
  useEffect(() => {
    fetch('/api/productes')
      .then((resposta) => resposta.json())
      .then((dades: Producte[]) => setProductes(dades))
      .catch(() => setError('No puc parlar amb el servidor. Està engegat?'))
  }, [])

  // PayPal ha cobrat: guardem el rebut i, si s'ha pagat, buidem el carro
  function enAcabarElPagament(dades: Resultat) {
    setResultat(dades)
    if (dades.pagat) carro.buidar()
  }

  // Pantalla del rebut
  if (resultat) {
    return (
      <main className="estreta">
        <Rebut resultat={resultat} onTornar={() => setResultat(null)} />
      </main>
    )
  }

  const unitatsDe = (id: string) => carro.linies.find((l) => l.id === id)?.quantitat ?? 0

  // Pantalla de la botiga
  return (
    <main>
      <header className="capcalera">
        <h1>Botiga DAM2</h1>
        <span className="insignia" aria-label={`${carro.unitats} articles al carro`}>
          🛒 {carro.unitats}
        </span>
      </header>

      {error && <p className="error">{error}</p>}

      <div className="disposicio">
        <section className="cataleg" aria-label="Catàleg">
          {productes.map((producte) => (
            <TargetaProducte
              key={producte.id}
              producte={producte}
              unitatsAlCarro={unitatsDe(producte.id)}
              onAfegir={carro.afegir}
            />
          ))}
        </section>

        <Carro
          linies={carro.linies}
          productes={productes}
          onAfegir={carro.afegir}
          onTreure={carro.treure}
          onEliminar={carro.eliminar}
          onBuidar={carro.buidar}
        >
          <BotoPayPal linies={carro.linies} onPagat={enAcabarElPagament} />
        </Carro>
      </div>

      <p className="pista">Paga amb el compte personal de proves de la sandbox (…@personal.example.com).</p>
    </main>
  )
}
