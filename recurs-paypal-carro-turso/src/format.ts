/** Màxim d'unitats d'un mateix producte (el servidor ho torna a comprovar) */
export const MAX_UNITATS = 10

/** 1500 cèntims → «15,00 €» */
export const euros = (centims: number) =>
  new Intl.NumberFormat('ca-ES', { style: 'currency', currency: 'EUR' }).format(centims / 100)

/** Màxim al carro d'un producte: el límit de la botiga o l'estoc, el que sigui més petit */
export const maximPer = (estoc: number) => Math.min(MAX_UNITATS, estoc)

/** '2026-12-08 16:05:12' (UTC, com el desa SQLite) → «8/12/2026, 17:05:12» (hora local) */
export const dataLocal = (text: string) =>
  new Date(text.replace(' ', 'T') + 'Z').toLocaleString('ca-ES')
