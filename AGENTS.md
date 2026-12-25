<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Git

Dopo ogni modifica ai file del progetto, creare un commit e pubblicarlo subito su GitHub con `git push` sulla remote di tracking corrente.
Dopo ogni commit, eseguire sempre `git push` sulla remote di tracking corrente.

# Stile

- **Vietato `italic`**: nessun testo in corsivo in tutto il progetto. Per l'enfasi usare il peso (`font-bold`), il colore o gli spaziature.
- Niente emoji come icone: usare solo icone `lucide-react`.
- Usare i token canonici di `src/app/globals.css` (`card`, `card-hover`, `btn-*`, `page-title`, `eyebrow`, `meta-mono`, `prose-*`) e i componenti condivisi (`Button`, `PageHeader`, `SectionHeading`, `EmptyState`, `MetaPill`, `AuthShell`, `LegalPage`) invece di riscrivere le classi a mano.
- In Tailwind v4 usare `bg-linear-*` (non `bg-gradient-to-*`).
- Hover unificato: ogni stato `hover:`/`group-hover:` deve avere `transition-smooth` (300ms ease-out, token canonico in `globals.css`); solo gli zoom su immagini usano `duration-500/700 ease-out`. Mai transizioni senza duration/ease, mai `transition` che includa transform su elementi mossi da framer-motion o drag.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
