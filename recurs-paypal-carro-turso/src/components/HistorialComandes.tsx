import { useEffect, useState } from 'react'
import { dataLocal, euros } from '../format'
import type { Comanda } from '../tipus'

/** Les últimes comandes desades a la base de dades (GET /api/comandes) */
export function HistorialComandes() {
  const [comandes, setComandes] = useState<Comanda[] | null>(null)
  const [error, setError] = useState('')

  // En obrir la pantalla, demanem l'historial al NOSTRE servidor (que el llegeix de la BD)
  useEffect(() => {
    fetch('/api/comandes')
      .then((resposta) => {
        if (!resposta.ok) throw new Error()
        return resposta.json()
      })
      .then((dades: Comanda[]) => setComandes(dades))
      .catch(() => setError("No s'ha pogut llegir l'historial."))
  }, [])

  if (error) return <p className="error">{error}</p>
  if (comandes === null) return <p className="pista">Carregant les comandes…</p>
  if (comandes.length === 0) return <p className="buit">Encara no hi ha cap comanda.</p>

  return (
    <section className="historial" aria-label="Historial de comandes">
      {comandes.map((comanda) => (
        <article key={comanda.id} className="comanda">
          <header>
            <h3>Comanda núm. {comanda.id}</h3>
            <span className={comanda.estat === 'PAGADA' ? 'estat pagada' : 'estat'}>{comanda.estat}</span>
          </header>
          <p className="pista">
            Creada el {dataLocal(comanda.creada)}
            {comanda.correu && <> · pagada per {comanda.correu}</>}
          </p>
          <ul>
            {comanda.linies.map((linia) => (
              <li key={linia.nom}>
                <span>
                  {linia.emoji} {linia.quantitat} × {linia.nom}
                </span>
                <span>{euros(linia.preu * linia.quantitat)}</span>
              </li>
            ))}
          </ul>
          <p className="total">
            Total <strong>{euros(comanda.total)}</strong>
          </p>
        </article>
      ))}
    </section>
  )
}
