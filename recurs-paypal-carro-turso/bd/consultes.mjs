import { bd } from './connexio.mjs'

// ════════════════════════════════════════════════════════════════════════════
//  Totes les consultes SQL de la botiga, en un sol lloc.
//  El servidor (servidor.mjs) no escriu SQL: crida aquestes funcions.
//  Els valors que venen de fora sempre van amb ? i args (mai enganxats al text).
// ════════════════════════════════════════════════════════════════════════════

// libSQL retorna files «especials»; les convertim en objectes normals de JavaScript
const aObjectes = (resultat) => resultat.rows.map((fila) => ({ ...fila }))

// ─── 1. El catàleg (JOIN de productes amb categories) ────────────────────────
export async function llegeixProductes() {
  const resultat = await bd.execute(`
    SELECT p.id, p.nom, p.descripcio, p.preu_centims AS preu, p.estoc, p.emoji,
           c.nom AS categoria
    FROM productes p
    JOIN categories c ON c.id = p.categoria_id
    ORDER BY c.id, p.nom`)
  return aObjectes(resultat)
}

// ─── 2. Només els productes d'una llista d'ids (per comprovar el carro) ──────
export async function llegeixProductesPerId(ids) {
  // Tants ? com ids: ['tassa', 'gorra'] → 'IN (?, ?)'
  const interrogants = ids.map(() => '?').join(', ')
  const resultat = await bd.execute({
    sql: `SELECT id, nom, preu_centims AS preu, estoc
          FROM productes WHERE id IN (${interrogants})`,
    args: ids,
  })
  return aObjectes(resultat)
}

// ─── 3. Desar una comanda nova (estat CREADA) amb totes les seves línies ─────
// batch(..., 'write') = TRANSACCIÓ: o es desen totes les sentències o cap.
export async function desaComanda(paypalId, total, articles) {
  await bd.batch(
    [
      {
        sql: 'INSERT INTO comandes (paypal_id, total_centims) VALUES (?, ?)',
        args: [paypalId, total],
      },
      ...articles.map(({ producte, quantitat }) => ({
        // L'id de la comanda acabada de crear el busquem amb una subconsulta
        sql: `INSERT INTO linies_comanda
                (comanda_id, producte_id, quantitat, preu_unitari_centims)
              VALUES ((SELECT id FROM comandes WHERE paypal_id = ?), ?, ?, ?)`,
        args: [paypalId, producte.id, quantitat, producte.preu],
      })),
    ],
    'write',
  )
}

// ─── 4. Una comanda pel seu id de PayPal, amb les línies i l'estoc actual ───
export async function llegeixComanda(paypalId) {
  const comandes = await bd.execute({
    sql: 'SELECT id, estat FROM comandes WHERE paypal_id = ?',
    args: [paypalId],
  })
  if (comandes.rows.length === 0) return null

  const linies = await bd.execute({
    sql: `SELECT l.producte_id AS id, l.quantitat, p.nom, p.estoc
          FROM linies_comanda l
          JOIN productes p ON p.id = l.producte_id
          WHERE l.comanda_id = ?`,
    args: [comandes.rows[0].id],
  })
  return { ...comandes.rows[0], linies: aObjectes(linies) }
}

// ─── 5. PayPal ha cobrat: comanda PAGADA i restem l'estoc (una transacció) ──
export async function marcaPagada(paypalId, { idCaptura, correu }, linies) {
  await bd.batch(
    [
      {
        sql: `UPDATE comandes
              SET estat = 'PAGADA', id_captura = ?, correu = ?, pagada_el = datetime('now')
              WHERE paypal_id = ?`,
        args: [idCaptura, correu, paypalId],
      },
      ...linies.map((linia) => ({
        sql: 'UPDATE productes SET estoc = estoc - ? WHERE id = ?',
        args: [linia.quantitat, linia.id],
      })),
    ],
    'write',
  )
}

// ─── 6. Les últimes 20 comandes amb les seves línies (JOIN de 3 taules) ─────
export async function llegeixComandes() {
  const resultat = await bd.execute(`
    SELECT c.id, c.estat, c.total_centims AS total, c.correu,
           c.creada_el AS creada, c.pagada_el AS pagada,
           p.emoji, p.nom, l.quantitat, l.preu_unitari_centims AS preu
    FROM comandes c
    JOIN linies_comanda l ON l.comanda_id = c.id
    JOIN productes p      ON p.id = l.producte_id
    WHERE c.id IN (SELECT id FROM comandes ORDER BY id DESC LIMIT 20)
    ORDER BY c.id DESC, p.nom`)

  // El JOIN torna una fila per LÍNIA; les agrupem per comanda amb un Map
  const perComanda = new Map()
  for (const fila of resultat.rows) {
    if (!perComanda.has(fila.id)) {
      const { id, estat, total, correu, creada, pagada } = fila
      perComanda.set(id, { id, estat, total, correu, creada, pagada, linies: [] })
    }
    const { emoji, nom, quantitat, preu } = fila
    perComanda.get(fila.id).linies.push({ emoji, nom, quantitat, preu })
  }
  return [...perComanda.values()]
}
