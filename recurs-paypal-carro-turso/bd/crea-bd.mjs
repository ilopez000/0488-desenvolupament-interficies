import { readFile } from 'node:fs/promises'
import { bd, EN_LINIA } from './connexio.mjs'

// ─── Crea (o torna a crear) les taules i hi posa les dades inicials ─────────
// S'executa amb:  npm run bd:crea
// ATENCIÓ: esborra les taules que hi hagués (i, per tant, les comandes desades).

const llegeix = (fitxer) => readFile(new URL(fitxer, import.meta.url), 'utf8')

const desti = EN_LINIA ? process.env.TURSO_DATABASE_URL : 'fitxer local botiga-local.db'
console.log(`Base de dades: ${desti}`)

// executeMultiple: executa un text amb moltes sentències SQL separades per ;
await bd.executeMultiple(await llegeix('./esquema.sql'))
console.log('✔ Taules creades: categories, productes, comandes i linies_comanda')

await bd.executeMultiple(await llegeix('./dades-inicials.sql'))

// Comprovació: comptem el que hi ha
const { rows } = await bd.execute(`
  SELECT (SELECT COUNT(*) FROM categories) AS categories,
         (SELECT COUNT(*) FROM productes)  AS productes`)
console.log(`✔ Dades inicials: ${rows[0].categories} categories i ${rows[0].productes} productes`)

bd.close()
