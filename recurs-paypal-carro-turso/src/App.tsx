import { useEffect, useMemo, useState } from 'react'
import { PayPalProvider } from '@paypal/react-paypal-js/sdk-v6'
import { BotoPayPal } from './components/BotoPayPal'
import { Carro } from './components/Carro'
import { HistorialComandes } from './components/HistorialComandes'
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
  const [pantalla, setPantalla] = useState<'botiga' | 'comandes'>('botiga')
  const [origenBd, setOrigenBd] = useState('')

  // Demana el catàleg (noms, preus i ESTOC) al NOSTRE servidor, que el llegeix de la BD
  function carregaProductes() {
    fetch('/api/productes')
      .then((resposta) => {
        // Si el servidor respon amb un error (p. ex., no pot llegir la BD), no hi ha catàleg
        if (!resposta.ok) throw new Error()
        return resposta.json()
      })
      .then((dades: Producte[]) => setProductes(dades))
      .catch(() => setError('No puc llegir el catàleg. Està engegat el servidor?'))
  }

  // En arrencar: el catàleg i quina base de dades fa servir el servidor
  useEffect(() => {
    carregaProductes()
    fetch('/api/config')
      .then((resposta) => resposta.json())
      .then((dades: { bd: string }) => setOrigenBd(dades.bd))
      .catch(() => {})
  }, [])

  // PayPal ha cobrat: guardem el rebut i, si s'ha pagat, buidem el carro i
  // tornem a demanar el catàleg (l'estoc ha baixat a la BD)
  function enAcabarElPagament(dades: Resultat) {
    setResultat(dades)
    if (dades.pagat) {
      carro.buidar()
      carregaProductes()
    }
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

  return (
    <main>
      <header className="capcalera">
        <h1>Botiga DAM2</h1>
        <nav className="pestanyes" aria-label="Pantalles">
          <button
            className={pantalla === 'botiga' ? '' : 'secundari'}
            onClick={() => setPantalla('botiga')}
          >
            Botiga
          </button>
          <button
            className={pantalla === 'comandes' ? '' : 'secundari'}
            onClick={() => setPantalla('comandes')}
          >
            Comandes
          </button>
        </nav>
        <span className="insignia" aria-label={`${carro.unitats} articles al carro`}>
          🛒 {carro.unitats}
        </span>
      </header>
      {origenBd && <p className="origen-bd">🗄️ Base de dades: {origenBd}</p>}

      {error && <p className="error">{error}</p>}

      {/* Pantalla de l'historial de comandes */}
      {pantalla === 'comandes' && <HistorialComandes />}

      {/* Pantalla de la botiga */}
      {pantalla === 'botiga' && (
        <>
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
        </>
      )}
    </main>
  )
}
