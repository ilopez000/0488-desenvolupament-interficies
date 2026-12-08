import { createClient } from '@libsql/client'

// ─── La connexió amb la base de dades ────────────────────────────────────────
// Si al .env hi ha l'adreça de Turso (libsql://…), ens connectem a la BD EN LÍNIA.
// Si no n'hi ha, fem servir un fitxer local (botiga-local.db): el codi és el mateix.
const URL_BD = process.env.TURSO_DATABASE_URL || 'file:botiga-local.db'

export const EN_LINIA = URL_BD.startsWith('libsql://')

export const bd = createClient({
  url: URL_BD,
  // El token és la «contrasenya» de la BD de Turso: només el sap el servidor
  authToken: process.env.TURSO_AUTH_TOKEN,
})
