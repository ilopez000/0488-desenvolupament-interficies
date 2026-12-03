# 0488 · Desenvolupament d'interfícies — exemples de classe

Exemples del mòdul **0488 Desenvolupament d'interfícies** del cicle **DAM** de [Prat FP](https://pratfp.com), curs 2026-27.

Stack del mòdul: **React 19 + TypeScript** sobre **Vite**, amb **React Router 8**. A partir de l'AEA2, **Storybook** per dissenyar i documentar components.

## Organització

Una carpeta per sessió de classe. Cada carpeta és un projecte independent que es pot obrir i executar tot sol.

| Sessió | Carpeta | Contingut |
|---|---|---|
| 3 | [`sessio-03-navegacio`](sessio-03-navegacio) | Navegació entre pantalles i creació de pàgines amb React Router 8: rutes, enllaços, disposicions amb `Outlet`, rutes dinàmiques, paràmetres de consulta i pàgina 404 |
| 4 | [`sessio-04-taller-web-de-zero`](sessio-04-taller-web-de-zero) | Taller **PratViatges**: una web sencera de zero — components amb props, CSS Modules i tokens, quatre pàgines més la fitxa de detall, i la navegació entre totes |
| 5 | [`sessio-05-estat-i-esdeveniments`](sessio-05-estat-i-esdeveniments) | **PratShop amb estat**: `useState` i les seves regles, esdeveniments, llistes filtrades amb `key`, formulari controlat amb validació, estat aixecat a `App` (el carro) i `useEffect` + `localStorage` |
| 5 | [`sessio-05-exemples-pas-a-pas`](sessio-05-exemples-pas-a-pas) | **Exemples pas a pas de la sessió 5**: set exemples curts i independents, un per apartat del guió — per què cal l'estat, les regles de `useState`, esdeveniments, llista filtrada i `key`, formulari controlat, aixecar l'estat i `useEffect` + `localStorage` |
| 6 | [`sessio-06-activitat-guiada`](sessio-06-activitat-guiada) | **Activitat guiada PratLlibres**: projecte de partida amb 10 `TODO` (cercador, filtre, `key`, preferits, globus, formulari controlat, `useEffect`) i 10 proves Vitest que els comproven amb `npm test` |
| 8 | [`sessio-08-components-i-storybook`](sessio-08-components-i-storybook) | **PratShop UI** (inici de l'AEA2): components de llibreria amb una API ben dissenyada — props tipades i documentades amb TSDoc, valors per defecte, `ComponentProps<'button'>`, composició i esdeveniments — `Boto`, `Insignia`, `Avis` i `Valoracio`, amb les seves històries de **Storybook** (controls, actions, autodocs i addon d'accessibilitat) i una pàgina d'aparador que els fa servir |
| 9 | [`sessio-09-hooks`](sessio-09-hooks) | **Els hooks i com fer-ne de propis**: set exemples molt curts — repàs de `useState`, `useEffect` i `useRef`, i quatre hooks propis (`useComptador`, `useDisclosure`, `useLocalStorage` i `useAmpladaFinestra`) amb les dues regles dels hooks comprovades per oxlint |
| 10 | [`sessio-10-apis`](sessio-10-apis) | **Connectar React amb APIs**: quatre exemples molt curts amb `fetch` — Dog CEO (`fetch` + `await`), PokéAPI (estats de càrrega i d'error, `resposta.ok`), **Dades obertes de Catalunya** amb Socrata (`useEffect`, paràmetres SoQL amb `URLSearchParams` i neteja) i un hook propi `useFetch` |
| 11 | [`sessio-11-apis-amb-clau`](sessio-11-apis-amb-clau) | **APIs amb clau**: OpenWeather (clau a la URL, `appid`) i TMDB (token a la capçalera `Authorization: Bearer`), claus al fitxer `.env` amb `import.meta.env` i `.env.example`, hook `useApi` amb token, dues APIs encadenades (*Pla de tarda*) i proxy de Vite per amagar la clau. Cal crear el `.env` amb les claus pròpies abans de `npm run dev` |
| 10-11 | [`sessio-10-11-joc-fetchopolis`](sessio-10-11-joc-fetchopolis) | **Fetchòpolis**, videojoc de repàs de les sessions 10 i 11 en **català, castellà i anglès**: una aventura en 2D de 14 capítols on parles amb la gent, superes reptes sobre `fetch`, estats, `useEffect`, dades obertes, claus d'API i el proxy, reculls objectes per obrir noves zones i fas peticions reals des d'una consola. Un sol `index.html`: es descarrega i s'obre al navegador. En acabar genera un informe en PDF |
| 13 | [`sessio-13-components-de-llibreries`](sessio-13-components-de-llibreries) | **Importar components d'altres llibreries (I)**: `npm install`, `package.json` i les formes d'import (per nom, per defecte, punt d'entrada, CSS i tipus) amb quatre llibreries petites — icones amb **lucide-react**, avisos amb **sonner**, codis QR amb **react-qr-code** i un calendari en català amb **react-day-picker** — i una *Comanda completa* de PratShop que les fa servir totes (codi de partida de les ampliacions) |
| 14 | [`sessio-14-llibreria-mui`](sessio-14-llibreria-mui) | **Importar components d'altres llibreries (II): MUI**: una llibreria completa amb tema propi (`createTheme`, `ThemeProvider`, `CssBaseline`), la prop `sx`, `Grid`, `Card`, la taula `DataGrid` de MUI X, un formulari dins d'un `Dialog` i el patró embolcall (`BotoPratShop` a `src/ui/`). Tauler de gestió de PratShop com a codi de partida de les ampliacions |
| Activitat | [`activitat-guiada-pratblog-google`](activitat-guiada-pratblog-google) | **PratBlog: inicia la sessió amb Google** — activitat guiada sobre un blog amb part d'administració que ara és oberta a tothom. 12 `TODO` per protegir-la amb el compte de Google: `GoogleOAuthProvider`, llegir el JWT amb `jwt-decode`, context de sessió amb `localStorage`, llista d'administradors a `VITE_ADMINS`, botó `<GoogleLogin />`, ruta protegida i capçalera amb l'usuari. 26 proves Vitest (`npm test`). Cal crear el `.env` amb l'ID de client propi abans de `npm run dev` |
| Recurs | [`recurs-ia-gratuita-react`](recurs-ia-gratuita-react) | **IA gratuïta a React** amb Groq (pla gratuït) i el model obert `gpt-oss-20b`: un **xatbot** amb historial, resposta en directe (streaming) i tres personalitats, i un **generador de tests** que demana JSON amb esquema (`json_schema` estricte), el valida i el pinta amb components (hook reutilitzable `useIAJson` per als projectes). La clau només la veu el servidor: proxy de Vite en local i funció de Cloudflare Pages (`functions/api/ia.ts`) publicat. Cal crear el `.env` amb la clau de Groq abans de `npm run dev` |
| Recurs | [`recurs-payoneer`](recurs-payoneer) | **Pagaments amb Payoneer Checkout**: botiga PratMerch amb servidor Node (Express) que crea la sessió de pagament (`POST /lists` amb autenticació bàsica), **exemple 1** amb la pàgina allotjada de Payoneer (`HOSTED`, redirecció i `returnUrl`/`cancelUrl`), **exemple 2** amb el formulari integrat (`EMBEDDED`, `@payoneer/checkout-web`), confirmació de l'estat des del servidor (`GET /lists/{longId}`) i tauler de notificacions. Mode **simulació** sense compte (per defecte) o **sandbox** amb credencials al `.env`. A Windows s'arrenca amb `arrenca.bat` |
| Recurs | [`recurs-login-google-d1`](recurs-login-google-d1) | **Login amb Google + Cloudflare D1**: continuació del recurs del login amb Google. Un **Worker** de Cloudflare verifica el token de Google amb `jose` i guarda els usuaris a la taula **`users`** d'una base de dades **D1**: registre el primer cop (`INSERT … ON CONFLICT DO UPDATE`), consulta (`SELECT`) i actualització (`UPDATE`) de les dades del perfil (àlies, cicle, bio, color), baixa (`DELETE`) i llista d'usuaris. D1 local o de Cloudflare (`npm run dev` / `dev:remota`). A Windows s'arrenca amb `arrenca.bat` i es publica amb `desplega.bat`. Cal l'ID de client de Google al `.env` |
| Recurs | [`recurs-stripe`](recurs-stripe) | **Pagaments amb Stripe (exemple mínim)**: botiga d'un sol producte amb un servidor Express d'un sol fitxer que crea una **Checkout Session** allotjada per Stripe (`POST /api/pagar`, redirecció a `checkout.stripe.com`, `success_url`/`cancel_url`) i confirma el pagament preguntant-ho a Stripe des del servidor (`GET /api/sessio/:id`, `payment_status`). Funciona a la **sandbox** de Stripe: compte gratuït només amb correu, sense DNI, targeta ni compte bancari. Targetes de prova 4242 (acceptada), 3155 (3D Secure) i 9995 (rebutjada). Cal la clau `sk_test_` al `.env`. A Windows s'arrenca amb `arrenca.bat` |
| Recurs | [`recurs-stripe-carro`](recurs-stripe-carro) | **Botiga amb carro de la compra i Stripe · activitat dels 25 forats**: continuació de `recurs-stripe`. Catàleg de sis productes que dona el servidor (`GET /api/productes`), **carro** fet amb un hook propi (`useCarro`: afegir, treure, eliminar, buidar, unitats) desat al `localStorage`, pagament de tot el carro amb una **Checkout Session de diverses línies** (`line_items` amb el preu del catàleg del servidor, validació de l'id i de la quantitat) i rebut amb les línies cobrades (`listLineItems`). El codi té **25 forats** `forat(xx)` que mostren un avís a la web o a la consola fins que s'omplen; el document del recurs explica què va a cada forat. Cal la clau `sk_test_` al `.env`. A Windows s'arrenca amb `arrenca.bat` |
| Recurs | [`recurs-paypal`](recurs-paypal) | **Pagaments amb PayPal (exemple mínim)**: la mateixa botiga d'un sol producte que `recurs-stripe`, però amb PayPal. Botó de l'**SDK v6 de PayPal** per a React (`PayPalProvider` i `PayPalOneTimePaymentButton` de `@paypal/react-paypal-js/sdk-v6`) i servidor Express d'un sol fitxer que parla amb l'**API d'ordres** de PayPal: *access token* amb Client ID i Secret (`/v1/oauth2/token`), creació de l'ordre amb el preu del servidor (`POST /api/comanda` → `/v2/checkout/orders`) i captura quan el client accepta (`POST /api/comanda/:id/capturar` → `.../capture`, estat `COMPLETED`). Funciona a la **sandbox** de PayPal (es paga amb el compte personal de proves). Cal el Client ID i el Secret de l'app de la sandbox al `.env`. A Windows s'arrenca amb `arrenca.bat` |
| Recurs | [`recurs-paypal-carro`](recurs-paypal-carro) | **Botiga amb carro de la compra i PayPal (exemple complet)**: continuació de `recurs-paypal` i versió PayPal de `recurs-stripe-carro`. Catàleg de sis productes que dona el servidor (`GET /api/productes`), **carro** amb un hook propi (`useCarro`: afegir, treure, eliminar, buidar, unitats) desat al `localStorage`, botó de l'**SDK v6 de PayPal** (`PayPalProvider`, `PayPalOneTimePaymentButton`) dins del carro (`children`), ordre de PayPal amb **diversos articles** (`items` + `breakdown.item_total`, preus del catàleg del servidor, validació de l'id i de la quantitat) i captura que retorna el **rebut** amb les línies cobrades i el número de captura. Funciona a la **sandbox** de PayPal. Cal el Client ID i el Secret de l'app de la sandbox al `.env` (els mateixos que a `recurs-paypal`). A Windows s'arrenca amb `arrenca.bat` |

## Com executar un exemple

```bash
cd sessio-04-taller-web-de-zero
npm install
npm run dev
```

Obre l'adreça que surt a la consola (per defecte `http://localhost:5173`).

Els projectes amb Storybook (des de la sessió 8) també tenen:

```bash
npm run storybook   # http://localhost:6006
```

## Requisits

- Node.js 20 o superior
- npm

---

Ignasi López Aylagas · ilopez@pratfp.com
