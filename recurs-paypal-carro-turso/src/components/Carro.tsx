import type { ReactNode } from 'react'
import { euros, maximPer } from '../format'
import type { LiniaCarro, Producte } from '../tipus'

type Props = {
  linies: LiniaCarro[]
  productes: Producte[]
  onAfegir: (id: string) => void
  onTreure: (id: string) => void
  onEliminar: (id: string) => void
  onBuidar: () => void
  children: ReactNode // aquí hi anirà el botó de pagar (el de PayPal)
}

/** El carro: línies amb − / + / ✕, el total, el botó de pagar i el de buidar */
export function Carro({ linies, productes, onAfegir, onTreure, onEliminar, onBuidar, children }: Props) {
  const producteDe = (id: string) => productes.find((p) => p.id === id)

  // Total en cèntims: la suma de preu × quantitat de cada línia
  const total = linies.reduce((suma, l) => suma + (producteDe(l.id)?.preu ?? 0) * l.quantitat, 0)

  if (linies.length === 0) {
    return (
      <aside className="carro">
        <h2>El teu carro</h2>
        <p className="buit">Encara no hi has posat res.</p>
      </aside>
    )
  }

  return (
    <aside className="carro">
      <h2>El teu carro</h2>
      <ul>
        {linies.map((linia) => {
          const producte = producteDe(linia.id)
          if (!producte) return null
          return (
            <li key={linia.id}>
              <span className="nom">
                {producte.emoji} {producte.nom}
              </span>
              <span className="quantitat">
                <button className="petit" onClick={() => onTreure(linia.id)} aria-label={`Una unitat menys de ${producte.nom}`}>
                  −
                </button>
                <span>{linia.quantitat}</span>
                <button
                  className="petit"
                  onClick={() => onAfegir(linia.id)}
                  disabled={linia.quantitat >= maximPer(producte.estoc)}
                  aria-label={`Una unitat més de ${producte.nom}`}
                >
                  +
                </button>
              </span>
              <span className="subtotal">{euros(producte.preu * linia.quantitat)}</span>
              <button className="eliminar" onClick={() => onEliminar(linia.id)} aria-label={`Treure ${producte.nom} del carro`}>
                ✕
              </button>
            </li>
          )
        })}
      </ul>

      <p className="total">
        Total <strong>{euros(total)}</strong>
      </p>
      {children}
      <button className="secundari" onClick={onBuidar}>
        Buidar el carro
      </button>
    </aside>
  )
}
