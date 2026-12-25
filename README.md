# Maxthenics

Piattaforma di calisthenics: programmi a catalogo, generatore di programmi con AI, coach in chat (Sthenox), Calisthenics Room con abbonamenti, italiano e inglese, tema chiaro e scuro.

## Avvio

```bash
npm install
cp .env.example .env.local   # poi compila i valori
npm run dev                  # http://localhost:3000
```

| Comando | Cosa fa |
| --- | --- |
| `npm run dev` | server di sviluppo |
| `npm run build` | build di produzione (fa anche il type check) |
| `npm run lint` | ESLint |
| `npm test` | Vitest (`src/__tests__`) |

### Variabili d'ambiente

Validate in `src/lib/env.ts`.

| Variabile | Uso |
| --- | --- |
| `JWT_SECRET` | firma del cookie di sessione `token` |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | database e login Google (Supabase Auth) |
| `SUPABASE_SECRET_KEY` | chiave segreta usata dal server per il database; va impostata prima di eseguire `supabase-rls.sql` |
| `EMAIL_FROM`, `CONTACT_EMAIL` | mittente delle email e casella che riceve contatti e feedback (facoltative) |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | OAuth Google legacy (`/api/auth/google`) |
| `OPENAI_API_KEY`, `OPENAI_BASE_URL`, `OPENAI_MODEL` | generatore programmi e chat Sthenox; `OPENAI_MODEL` accetta più modelli separati da virgola, usati in ordine se uno è pieno o fermo |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | checkout, abbonamenti, webhook |
| `RESEND_API_KEY` | email (contatti, feedback) |
| `NEXT_PUBLIC_APP_URL`, `CLIENT_URL` | URL pubblico per redirect e link |

## Architettura

- **Next.js 16 + React 19.** Le pagine pubbliche passano da `src/app/[...slug]/page.tsx`, che genera metadata SEO e contenuto indicizzabile, poi monta `AppShell`: da lì in poi la navigazione è client-side con `react-router-dom` (rotte in `src/app/App.tsx`, pagine in `src/templates/`).
- **API** in `src/app/api/*` (route handler). Autenticazione: cookie httpOnly `token` (JWT), letto da `getUserId()` in `src/lib/auth.ts`. Nel client lo stato utente arriva solo da `useAuth()` (`src/context/AuthContext.tsx`); non esiste un token in `localStorage`.
- **Dati**: Supabase (`schema.sql`, modelli in `src/models/`). Il catalogo dei programmi è statico in `src/data/programs.ts`.
- **Contesti**: auth, carrello, chat, lingua (`t(it, en)`), tema.

Aggiungere una pagina: crea il template in `src/templates/`, la `<Route>` in `App.tsx`, lo slug in `STATIC_SLUGS` di `[...slug]/page.tsx` e, se privata, il percorso in `STATIC_NOINDEX_PATHS` di `src/lib/seo.ts`.

## Onboarding dopo l'accesso

`/welcome` (`src/templates/Welcome.tsx`, logica in `src/lib/onboarding.ts`).

1. Dopo registrazione, login email o login Google si chiama `postAuthPath(email, destinazione)`: se l'account non ha ancora fatto l'onboarding su questo dispositivo, si va a `/welcome?next=<destinazione>`.
2. Quattro passaggi: obiettivo, livello (con riferimenti in trazioni, dip, skill), attrezzatura + giorni a settimana + eventuali dolori, riepilogo.
3. Alla fine `completeOnboarding()` salva le risposte in `localStorage` (`maxthenics_prefs_v1`), aggiorna il profilo di Sthenox (`sthenox_profile_v1`) e segna l'account come fatto (`maxthenics_onboarded_v1`).
4. Il riepilogo propone tre strade: generatore AI già precompilato, un programma del catalogo scelto da `recommendProgram()`, chat con Sthenox.

"Salta per ora" segna l'account come fatto e porta alla destinazione. La dashboard mostra la card "Imposta il tuo profilo" agli account che non sono passati da `/welcome` (ad esempio chi si è registrato prima di questa versione); la voce "Preferenze di allenamento" riapre il flusso in qualsiasi momento.

Limite noto: lo stato è per dispositivo. Su un nuovo browser l'onboarding viene riproposto. Per renderlo per account serve una colonna sul profilo utente in Supabase.

## Design system

Le regole operative sono in `AGENTS.md`. In breve:

- **Tipografia**: Archivo largo (`--font-display`, asse `wdth` a 118) per `h1`, `h2` e `.page-title`; Inter per tutto il resto. Niente corsivo.
- **Colori**: zinc come neutro, rosso `#dc2626` e arancio `#f97316` come accenti; il gradiente rosso→arancio è riservato alle CTA primarie.
- **Token** in `src/app/globals.css`: `page-shell`, `container-max`, `card`, `card-hover`, `btn-primary|secondary|ghost`, `input-field`, `choice` / `choice-active`, `page-title`, `eyebrow`, `meta-mono`, `body-copy`, `prose-*`, `hairline`, `transition-smooth`.
- **Componenti condivisi**: `Button`, `PageHeader`, `SectionHeading`, `EmptyState`, `MetaPill`, `AuthShell`, `LegalPage`.
- **Movimento**: ogni hover usa `transition-smooth` (300 ms ease-out); `prefers-reduced-motion` è rispettato globalmente.
- Icone solo da `lucide-react`, mai emoji.

## Storico

Vedi [CHANGELOG.md](CHANGELOG.md).
