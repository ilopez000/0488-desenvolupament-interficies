/** Un producte del catàleg, tal com el dona el servidor (preu en cèntims) */
export type Producte = {
  id: string
  nom: string
  descripcio: string
  preu: number
  emoji: string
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
  idCaptura: string
  import: number
  correu: string | null
  linies: LiniaCobrada[]
}
