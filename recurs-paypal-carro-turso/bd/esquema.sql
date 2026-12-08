-- ════════════════════════════════════════════════════════════════════════════
--  Botiga DAM2 · Esquema de la base de dades (SQLite / Turso)
--  Quatre taules relacionades:
--    categories 1 ── N productes 1 ── N linies_comanda N ── 1 comandes
-- ════════════════════════════════════════════════════════════════════════════

-- Esborrem les taules si ja hi eren (en ordre invers: primer les que depenen d'altres)
DROP TABLE IF EXISTS linies_comanda;
DROP TABLE IF EXISTS comandes;
DROP TABLE IF EXISTS productes;
DROP TABLE IF EXISTS categories;

-- Les famílies de productes (Roba, Accessoris…)
CREATE TABLE categories (
  id  INTEGER PRIMARY KEY AUTOINCREMENT,
  nom TEXT    NOT NULL UNIQUE
);

-- El catàleg: abans era una constant dins de servidor.mjs, ara viu aquí
CREATE TABLE productes (
  id           TEXT    PRIMARY KEY,                          -- 'samarreta', 'tassa'…
  nom          TEXT    NOT NULL,
  descripcio   TEXT    NOT NULL,
  preu_centims INTEGER NOT NULL CHECK (preu_centims > 0),    -- 1500 = 15,00 €
  estoc        INTEGER NOT NULL DEFAULT 0 CHECK (estoc >= 0), -- unitats al magatzem
  emoji        TEXT    NOT NULL,
  categoria_id INTEGER NOT NULL REFERENCES categories (id)   -- clau forana
);

-- Una fila per cada compra que es comença amb el botó de PayPal
CREATE TABLE comandes (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,  -- el nostre número de comanda
  paypal_id     TEXT    NOT NULL UNIQUE,            -- l'id de l'ordre que dona PayPal
  estat         TEXT    NOT NULL DEFAULT 'CREADA' CHECK (estat IN ('CREADA', 'PAGADA')),
  total_centims INTEGER NOT NULL,
  correu        TEXT,                               -- qui ha pagat (quan ja s'ha pagat)
  id_captura    TEXT,                               -- núm. de rebut de PayPal
  creada_el     TEXT    NOT NULL DEFAULT (datetime('now')),
  pagada_el     TEXT
);

-- Què hi ha a cada comanda: una fila per producte (taula intermèdia N:M)
CREATE TABLE linies_comanda (
  comanda_id           INTEGER NOT NULL REFERENCES comandes (id) ON DELETE CASCADE,
  producte_id          TEXT    NOT NULL REFERENCES productes (id),
  quantitat            INTEGER NOT NULL CHECK (quantitat BETWEEN 1 AND 10),
  preu_unitari_centims INTEGER NOT NULL,  -- el preu del dia de la compra
  PRIMARY KEY (comanda_id, producte_id)
);
