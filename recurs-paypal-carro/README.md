# Recurs 0488 · Botiga amb carro de la compra i pagament amb PayPal

Botiga en línia petita feta amb **React 19 + TypeScript** (Vite) i un servidor **Express**. Té catàleg, carro de la compra (es desa al `localStorage`) i es paga amb el botó de **PayPal** (SDK v6, `@paypal/react-paypal-js`), sempre a la **sandbox**: no es cobra mai diners de debò.

És la continuació de `recurs-paypal` (un sol producte) i fa el mateix que `recurs-stripe-carro`, però amb PayPal.

## Què necessites

- Node.js 20 o superior.
- Una app de la sandbox de PayPal (developer.paypal.com > Apps & Credentials): **Client ID** i **Secret**. Si ja vas fer `recurs-paypal`, són els mateixos.
- El compte **personal** de proves de la sandbox (…@personal.example.com) per pagar.

## Arrencar-la

**Windows:** doble clic a `arrenca.bat` (crea el `.env`, t'obre el Bloc de notes si falten les claus, instal·la els paquets i obre la web).

**A mà (qualsevol sistema):**

```bash
cp .env.example .env      # i hi enganxes el Client ID i el Secret
npm install
npm run dev               # servidor a :3001 i web a http://localhost:5173
```

## Fitxers

```
servidor.mjs                        catàleg, /api/config, /api/productes, POST /api/comanda (valida el carro i crea l'ordre)
                                    i POST /api/comanda/:id/capturar (cobra i retorna el rebut)
src/App.tsx                         PayPalProvider + pantalla de la botiga (catàleg, carro) i del rebut
src/useCarro.ts                     hook del carro (estat + localStorage)
src/components/TargetaProducte.tsx  fitxa de producte
src/components/Carro.tsx            carro amb − / + / ✕, total, botó de pagar (children) i buidar
src/components/BotoPayPal.tsx       botó de PayPal: createOrder, onApprove, onCancel, onError
src/components/Rebut.tsx            el que PayPal diu que s'ha cobrat
src/tipus.ts · src/format.ts        tipus i format de preus
```

## La regla d'or

La web només envia **quin producte i quantes unitats** (`{ id, quantitat }`). Els noms i els preus surten sempre del catàleg del **servidor**, i el cobrament (captura) també el fa el servidor, amb el secret que mai arriba al navegador.
