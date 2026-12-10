# Changelog

Tutte le modifiche rilevanti a Maxthenics. Formato ispirato a [Keep a Changelog](https://keepachangelog.com/it/1.1.0/), date in formato ISO.

## [0.2.2] - 2026-12-10

### Sicurezza
- Checkout Stripe (`create-checkout-session`, `create-subscription-session`): l'utente ora si legge dal cookie di sessione con `getUserId()`, non più dal body della richiesta. Prima chiunque poteva indicare un altro `userId` e legare il checkout al cliente Stripe e all'account di qualcun altro.

### Corretto
- Acquisti da Carrello e Calisthenics Room registrati come `guest`: il client inviava `user.id`, che è sempre vuoto. Ora l'account viene riconosciuto dal cookie.
- Errori di lint in `ChatLayoutClient` e `NotFound` (setState dentro un effect): sostituito con `useSyncExternalStore`.

## [0.2.1] - 2026-12-10

### Modificato
- **Generatore AI (`/create`) migrato al design system**: intestazione con `PageHeader`, contenitore `card`, bottoni `btn-primary` / `btn-secondary`, campi `input-field`, tutte le opzioni selezionabili con `choice` / `choice-active`. Rimossi bagliori, sfumature decorative, blob di sfondo, bordi doppi e `font-black`. Un componente `StepTitle` sostituisce le cinque intestazioni copiate a mano. Avanzamento compatto su mobile, colonna laterale su desktop.
- Pagina "Accedi per creare" ora usa `EmptyState` e riporta a `/create` dopo il login.
- Token `choice` reso indipendente dal layout: padding e disposizione li decide chi lo usa.

### Corretto
- Guida: nella sidebar la sezione attiva era bianca anche in tema chiaro, quindi invisibile.
- Chat: icone di azione (rinomina, elimina, copia, feedback) quasi invisibili in tema scuro; rinomina ed elimina ora compaiono anche con la tastiera. Campo di ricerca con `input-field`.

## [0.2.0] - 2026-12-10

### Aggiunto
- **Onboarding dopo l'accesso** (`/welcome`): quattro passaggi (obiettivo, livello con riferimenti concreti come il numero di trazioni, attrezzatura e giorni a settimana, riepilogo). Si apre dopo registrazione, login email e login Google finché l'account non lo completa o lo salta. Rispetta `?redirect=`: chi stava andando al carrello ci torna alla fine.
- Le risposte dell'onboarding precompilano il generatore AI (`/create`) e il profilo del coach Sthenox.
- Programma consigliato dal catalogo in base a obiettivo e livello (`recommendProgram` in `src/lib/onboarding.ts`).
- Card "Imposta il tuo profilo di allenamento" in dashboard per gli account che non sono passati da `/welcome`; voce "Preferenze di allenamento" per rifarlo.
- Font display **Archivo** (asse di larghezza) per `h1`, `h2` e `page-title`; Inter resta per il testo.
- Token `input-field`, `choice`, `choice-active` in `globals.css`; focus da tastiera visibile su tutto il sito.
- `CHANGELOG.md`, README riscritto con setup, architettura e design system.
- Test `src/__tests__/onboarding.test.ts`.

### Corretto
- **Dashboard, Le mie schede, Il mio programma e Prezzi** cercavano un `token` in `localStorage` che il login non salva più (la sessione è un cookie httpOnly): la dashboard rimandava sempre al login e i programmi salvati sul server non comparivano. Ora usano lo stato di `AuthContext` e il cookie.
- Eliminare un programma solo locale con l'utente loggato non si blocca più sul 404 del server.
- In tema chiaro `card-hover` scuriva le card al passaggio del mouse.
- `MetaPill` era leggibile solo in tema scuro.
- Placeholder dei campi quasi invisibili (`zinc-700` su fondo scuro).
- Selezione del testo illeggibile in tema chiaro.
- Utility `section-padding` e `container-max` definite due volte.
- `alert()` nel checkout sostituiti dalle notifiche del sito.

### Modificato
- Dashboard: statistiche reali (programmi acquistati, programmi AI, piano) al posto dei numeri fissi; rimossi i link "Metodi di pagamento" e "Sicurezza account" che portavano tutti alla cronologia acquisti; il coach si chiama Sthenox ovunque.
- Login, registrazione e login Google portano alla dashboard (o a `?redirect=`) invece che alla home.

## [0.1.0] - 2026-10-11

Prima versione pubblica: landing, catalogo programmi e contenuti, Calisthenics Room, guida, generatore AI di programmi, chat Sthenox, carrello e abbonamenti Stripe, login email e Google, tema chiaro/scuro, italiano e inglese.
