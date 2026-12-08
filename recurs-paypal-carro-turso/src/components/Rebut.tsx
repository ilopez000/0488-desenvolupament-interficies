import { euros } from '../format'
import type { Resultat } from '../tipus'

type Props = {
  resultat: Resultat
  onTornar: () => void
}

/** El rebut: el que PayPal diu que s'ha cobrat de debò (passant pel nostre servidor) */
export function Rebut({ resultat, onTornar }: Props) {
  return (
    <>
      <h1>Resultat del pagament</h1>

      {resultat.pagat ? (
        <article className="rebut">
          <p className="ok">Pagament confirmat</p>
          <p className="pista">
            Comanda núm. <strong>{resultat.numComanda}</strong> desada a la base de dades
          </p>
          <ul>
            {resultat.linies.map((linia) => (
              <li key={linia.nom}>
                <span>
                  {linia.quantitat} × {linia.nom}
                </span>
                <span>{euros(linia.import)}</span>
              </li>
            ))}
          </ul>
          <p className="total">
            Total pagat <strong>{euros(resultat.import)}</strong>
          </p>
          <p className="pista">
            Núm. de rebut de PayPal: <strong>{resultat.idCaptura}</strong>
            {resultat.correu && <> · pagat per {resultat.correu}</>}
          </p>
        </article>
      ) : (
        <p className="error">El pagament no s'ha completat.</p>
      )}

      <button onClick={onTornar}>Tornar a la botiga</button>
    </>
  )
}
