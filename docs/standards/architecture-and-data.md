# Architecture and data

Part of the code standards; [`docs/standards.md`](../standards.md) is the index. Section numbers (§N) are the ones PRs, specs and code comments cite.

## Architecture and ADRs (§7)

Follow every ADR in `docs/adr/`. A change that breaks one needs a new or updated ADR in the same PR, agreed with Matt. ADR 0004 lists directions not to bring back.

- **No language specifics in game code** (ADR 0001). Words, gap sentences, system fallback fonts, text direction, word-break, feedback phrases and matching settings live in `packages/core/src/packs/<id>/` JSON; components never name a language, script or font (fonts are declared only in `src/fonts/`, ADR 0003).
- **Pack content only through the registry** (`packages/core/src/packs/index.ts`; ADR 0007). Every item and prompt has an `id` that is never changed or reused; retire an item instead of deleting it.
- **A pack's content and its story scenes stay in separate modules all the way down**, a shared course's included (ADR 0036): a module `content.ts` imports never imports `scenes.json`, and one `story.ts` imports never imports the words or gaps. Why: the bundler puts what one module imports in one chunk, so every screen that loads the words would also fetch the scenes.
- **All interface text in one typed English messages file** (`packages/core/src/i18n/en.ts`; English is the only **interface language** for now, ADR 0023), read through next-intl in ICU syntax. Client components use `useTranslations()` and server components `getTranslations()`, in the static shell too: the request config (`src/i18n/request.ts`, with the rest of the next-intl setup in `src/i18n/`) reads no cookie, and the root layout's `NextIntlClientProvider` takes its messages from it. A server component a client screen shows (`Brand`, `LegalLinks`) is passed to it as a prop rather than made a client component. Nothing imports `en` to show it, except `global-error.tsx`: it replaces the root layout, so it gives `NextIntlClientProvider` the messages itself. No literal copy in components.
- **Outcomes are whose heart broke** (ADR 0002): `{ loser, reason }`, never "correct: true".
- **Answers are strictly right or wrong** via `packages/core/src/lib/matching.ts`; no partial credit (ADR 0004).
- **Guest first** (ADR 0006, 0008): nothing requires signing in, but only accounts keep anything. No best scores or word history in the browser; `localStorage` is only for settings like sound and the game options (ADR 0011), read and written inside try/catch; the chosen language is a cookie.
- **Database only on the server**, through `src/server/` and the features' `server/` folders; the browser never talks to Postgres.
- **Migrations work with the code that is live now** (ADR 0014). They are additive only: new tables, and new columns that are nullable or have a default. Never drop, rename or change the type of something the live code uses in the same PR as the code change; a destructive change takes two PRs, first stop using it, then drop it once that is deployed. A migration already on `main` is never edited. Why: the migration reaches prod before the new code does, and stays applied if the build fails after it. A break is graded High.
