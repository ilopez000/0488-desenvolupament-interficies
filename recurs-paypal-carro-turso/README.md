# Recurs 0488 · Botiga amb carro, PayPal i base de dades Turso

Continuació de `recurs-paypal-carro`: la mateixa botiga (**React 19 + TypeScript** amb Vite i servidor **Express**, pagament amb l'**SDK v6 de PayPal** a la sandbox), però ara les dades viuen en una **base de dades relacional en línia**: **[Turso](https://turso.tech)** (SQLite al núvol, pla gratuït).

Què canvia respecte de `recurs-paypal-carro`:

- El **catàleg** ja no és una constant de `servidor.mjs`: és la taula `productes` (amb `categories` i **estoc**).
- Cada compra queda desada a les taules `comandes` i `linies_comanda` (estat `CREADA` → `PAGADA`).
- En cobrar, el servidor **resta l'estoc** dins d'una **transacció** (`bd.batch(..., 'write')`).
- La web mostra la categoria i l'estoc, no deixa afegir més unitats de les que queden i té una pestanya **Comandes** amb l'historial.

## Què necessites

- Node.js 20 o superior.
- Les claus de l'app de la sandbox de PayPal (les mateixes de `recurs-paypal`).
- Un compte gratuït de Turso (app.turso.tech, s'hi entra amb GitHub o Google), una base de dades i un **token**. Si encara no en tens, la botiga funciona igual amb un **fitxer local** (`botiga-local.db`).

## Arrencar-la

**Windows:** doble clic a `arrenca.bat` (crea el `.env`, instal·la els paquets, crea les taules la primera vegada i obre la web). Per esborrar-ho tot i tornar a les dades inicials: `crea-bd.bat`.

**A mà (qualsevol sistema):**

```bash
cp .env.example .env      # claus de PayPal + (opcional) URL i token de Turso
npm install
npm run bd:crea           # crea les 4 taules i hi posa els 6 productes
npm run dev               # servidor a :3001 i web a http://localhost:5173
```

## Fitxers

```
bd/esquema.sql                       CREATE TABLE de categories, productes, comandes i linies_comanda
bd/dades-inicials.sql                3 categories i 6 productes (amb estoc)
bd/connexio.mjs                      createClient de @libsql/client: Turso si hi ha URL al .env, si no fitxer local
bd/crea-bd.mjs                       npm run bd:crea: executa l'esquema i les dades inicials
bd/consultes.mjs                     totes les consultes SQL (JOIN, IN, batch/transaccions)
servidor.mjs                         /api/config, /api/productes, POST /api/comanda, POST /api/comanda/:id/capturar, /api/comandes
src/App.tsx                          PayPalProvider, pestanyes Botiga / Comandes, rebut
src/components/TargetaProducte.tsx   fitxa amb categoria i estoc
src/components/Carro.tsx             carro (límit = estoc)
src/components/BotoPayPal.tsx        botó de PayPal (igual que abans)
src/components/Rebut.tsx             rebut amb el número de comanda de la BD
src/components/HistorialComandes.tsx historial de comandes
```

## Les regles d'or

1. La web només envia **quin producte i quantes unitats**. Preus i estoc surten de la **base de dades**, via el servidor.
2. La web **no parla mai** amb la base de dades: només el servidor, amb el token del `.env`.
3. Els valors de fora sempre van com a **paràmetres** (`?` + `args`), mai enganxats al text SQL.
4. El que s'ha de desar junt es desa en una **transacció**: o tot o res.
