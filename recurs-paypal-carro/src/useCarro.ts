import { useCallback, useEffect, useState } from 'react'
import { MAX_UNITATS } from './format'
import type { LiniaCarro } from './tipus'

/** Nom amb què desem el carro al localStorage del navegador */
export const CLAU_CARRO = 'botiga-dam2-paypal-carro'

/**
 * El carro de la compra: una llista de { id, quantitat }.
 * Es desa al localStorage, així no es perd si es recarrega la pàgina.
 */
export function useCarro() {
  // Estat inicial: el carro desat (convertit de JSON) o, si no n'hi ha, una llista buida
  const [linies, setLinies] = useState<LiniaCarro[]>(() => JSON.parse(localStorage.getItem(CLAU_CARRO) ?? '[]'))

  // Cada vegada que canvia el carro, el tornem a desar
  useEffect(() => {
    localStorage.setItem(CLAU_CARRO, JSON.stringify(linies))
  }, [linies])

  function afegir(id: string) {
    setLinies((actuals) => {
      const jaHiEs = actuals.some((l) => l.id === id)
      if (jaHiEs) {
        // Llista NOVA on aquest producte té una unitat més (sense passar de MAX_UNITATS)
        return actuals.map((l) => (l.id === id ? { ...l, quantitat: Math.min(l.quantitat + 1, MAX_UNITATS) } : l))
      }
      // Llista NOVA amb les línies d'abans i una de nova amb 1 unitat
      return [...actuals, { id, quantitat: 1 }]
    })
  }

  function treure(id: string) {
    setLinies((actuals) =>
      actuals
        .map((l) => (l.id === id ? { ...l, quantitat: l.quantitat - 1 } : l))
        // Fora les línies que s'han quedat a 0 unitats
        .filter((l) => l.quantitat > 0),
    )
  }

  function eliminar(id: string) {
    setLinies((actuals) => actuals.filter((l) => l.id !== id))
  }

  // useCallback: sempre és la mateixa funció (es pot passar a altres components sense problemes)
  const buidar = useCallback(() => setLinies([]), [])

  // Nombre total d'unitats (per a la insígnia del carro)
  const unitats = linies.reduce((suma, l) => suma + l.quantitat, 0)

  return { linies, unitats, afegir, treure, eliminar, buidar }
}
