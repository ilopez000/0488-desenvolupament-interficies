import { euros, maximPer } from '../format'
import type { Producte } from '../tipus'

type Props = {
  producte: Producte
  unitatsAlCarro: number
  onAfegir: (id: string) => void
}

/** La fitxa d'un producte del catàleg amb el botó d'afegir al carro */
export function TargetaProducte({ producte, unitatsAlCarro, onAfegir }: Props) {
  const esgotat = producte.estoc === 0
  const ple = unitatsAlCarro >= maximPer(producte.estoc)

  let textBoto = 'Afegir al carro'
  if (esgotat) textBoto = 'Esgotat'
  else if (ple) textBoto = "Màxim d'unitats"
  else if (unitatsAlCarro > 0) textBoto = `Afegir (${unitatsAlCarro} al carro)`

  return (
    <article className="producte">
      <span className="emoji" aria-hidden="true">
        {producte.emoji}
      </span>
      <span className="categoria">{producte.categoria}</span>
      <h3>{producte.nom}</h3>
      <p className="descripcio">{producte.descripcio}</p>
      <p className="preu">{euros(producte.preu)}</p>
      <p className={producte.estoc <= 3 ? 'estoc poc' : 'estoc'}>
        {esgotat ? 'Sense estoc' : `Queden ${producte.estoc} unitats`}
      </p>
      <button onClick={() => onAfegir(producte.id)} disabled={ple}>
        {textBoto}
      </button>
    </article>
  )
}
