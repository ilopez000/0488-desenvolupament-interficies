/** Un producte del catàleg, tal com el dona el servidor des de la BD (preu en cèntims) */
export type Producte = {
  id: string
  nom: string
  descripcio: string
  preu: number
  estoc: number // unitats que queden al magatzem
  emoji: string
  categoria: string // nom de la categoria (ve d'un JOIN)
}

/** Una línia del carro: només QUIN producte i QUANTES unitats (el preu no hi és) */
export type LiniaCarro = {
  id: string
  quantitat: number
}

/** Un article cobrat, tal com el retorna PayPal a través del nostre servidor (import en cèntims) */
export type LiniaCobrada = {
  nom: string
  quantitat: number
  import: number
}

/** La resposta de POST /api/comanda/:id/capturar */
export type Resultat = {
  pagat: boolean
  numComanda: number // el número de la comanda a la NOSTRA base de dades
  idCaptura: string
  import: number
  correu: string | null
  linies: LiniaCobrada[]
}

/** Una comanda de l'historial (GET /api/comandes) */
export type Comanda = {
  id: number
  estat: 'CREADA' | 'PAGADA'
  total: number
  correu: string | null
  creada: string // data i hora en UTC: '2026-12-08 16:05:12'
  pagada: string | null
  linies: { emoji: string; nom: string; quantitat: number; preu: number }[]
}
