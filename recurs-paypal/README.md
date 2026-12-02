# Recurs 0488 · Pagaments amb PayPal (exemple mínim)

Exemple del recurs **«Cobrar amb PayPal des d'una web React»** del mòdul 0488 Desenvolupament d'interfícies (DAM2, Prat FP).

Una botiga d'un sol producte feta amb **React 19 + TypeScript + Vite** i un **servidor Express** d'un sol fitxer que parla amb l'**API d'ordres de PayPal** (`/v2/checkout/orders`). El botó de pagament és el de l'**SDK v6 de PayPal** per a React (`@paypal/react-paypal-js/sdk-v6`). Tot funciona a la **sandbox** de PayPal: no es cobra res de debò.

És el mateix exercici que `recurs-stripe`, però amb PayPal.

## Què cal

- Node.js 20 o superior.
- Un compte de PayPal per entrar a [developer.paypal.com](https://developer.paypal.com) (és gratuït).
- El **Client ID** i el **Secret** de l'app de la sandbox: *Apps & Credentials* (amb el selector a **Sandbox**) > *Default Application*.
- El correu i la contrasenya del **compte personal de proves** (`...@personal.example.com`): *Testing Tools > Sandbox Accounts*. És el «client» que paga.

## Arrencar-lo

**A Windows:** `prepara-classe.bat` instal·la els paquets abans de la classe (no calen les claus). Després, doble clic a `arrenca.bat`. Si al `.env` hi falten les claus, l'obre amb el Bloc de notes perquè les hi enganxis; si hi són, engega el servidor i la web i obre el navegador.

**A mà (qualsevol sistema):**

```bash
cp .env.example .env      # i posa-hi PAYPAL_CLIENT_ID i PAYPAL_CLIENT_SECRET
npm install
npm run dev               # servidor a :3001 i web a :5173
```

Obre `http://localhost:5173`, prem **PayPal** i entra amb el compte personal de proves.

## Com funciona

1. La web demana el Client ID al servidor (`GET /api/config`) i el passa a `PayPalProvider`, que carrega l'SDK de PayPal.
2. En prémer el botó, `createOrder` crida `POST /api/comanda`. El servidor demana un *access token* a PayPal amb el Client ID i el Secret i crea l'ordre amb el preu que **decideix el servidor** (15,00 €).
3. PayPal obre la seva finestra; el client hi entra i accepta.
4. `onApprove` crida `POST /api/comanda/:id/capturar`. El servidor **captura** l'ordre (és quan es cobra) i comprova que l'estat sigui `COMPLETED`.

## Fitxers

```
servidor.mjs     el servidor: GET /api/config, POST /api/comanda i POST /api/comanda/:id/capturar
src/App.tsx      la web: PayPalProvider, el botó de PayPal i el resultat
.env.example     plantilla del .env (el .env no es puja mai a GitHub)
arrenca.bat      arrencada a Windows amb doble clic
```

## Seguretat

- El **Secret** només el fa servir el servidor. El Client ID sí que pot arribar al navegador.
- El servidor només parla amb `api-m.sandbox.paypal.com`: no pot cobrar de debò.
- El preu no ve mai del navegador i el pagament es dona per bo quan el servidor ha capturat l'ordre, no quan la web ho diu.
