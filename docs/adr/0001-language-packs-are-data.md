# Language packs are data, with no language specifics in game code

Korean is the only language shipped, but more are planned, so everything language-specific (words, gap sentences, fonts, text direction, word-break rules, feedback phrases, answer-matching settings, toggle labels) lives in a folder of JSON files per pack under `src/packs/`, read through one registry. Components, game logic and styles must not hard-code any language, script or font. This costs some indirection now (fonts load from pack data rather than being imported, `lang`/`dir` travel with every piece of text) in exchange for adding a language without touching game code.

## Update (2026-12-20, #1059): interface text follows the course again

ADR 0037 brings back the update of 2026-12-04 below, with a Korean interface: the request config takes the locale from the chosen course's base language, and (since #1134) each interface language has its own static shell. Which courses a player is offered follows their **player language** (I SPEAK on the account, else the browser's languages).

## Update (2026-12-19, #402): an English course is a shared course and a layer

A course that teaches English is the **shared course** (`packages/core/src/packs/en/`, the English side) plus a **translation layer** per base language (`en-<base>/`), which the registry joins into the same pack shapes (ADR 0036). Game code still reads one shape through one registry.

## Update (2026-12-04, #33): interface text follows the base language

Superseded by ADR 0023 (2026-12-05), and brought back by ADR 0037 (2026-12-20). A course whose base language has no interface text isn't offered: the language step lists the player language's courses, and the player language is always one with interface text.

Interface text is not pack data: it is one typed messages file per **interface language** in `src/i18n/` (`en.ts` first, every other file checked against its shape through next-intl's type augmentation, so a missing or extra key fails the type check), and the screen shows the file for the chosen pack's base language. It is read through next-intl (decision: Matt, 2026-12-04, replacing a hand-made provider and lookup): its request config (`src/i18n/request.ts`) takes the locale from the `wd-pack` cookie's course, with no language in the address or `Accept-Language` detection, and loads only that language's messages (since #1134 through an internal `[lang]` segment the cookie picks, ADR 0037). Server components read text on the server with `getTranslations()`; client components use `useTranslations()` under `NextIntlClientProvider`, which gets only the current language's messages; ICU formatting fills in values. `<html lang>`, the `lang`/`dir` on interface text and date formats follow it. There is no separate setting: choosing a pack chooses the interface. A pack whose base language has no interface set yet stays out of the registry's list, so content can land before its translation. Pages outside a pack (privacy, terms, credits, `/learn`, error pages) and share cards stay English. The static shell (page titles, fallbacks) is prerendered once per interface language and served in the course's (ADR 0037), so it stays static (ADR 0011) and the root layout's `<html lang>` says the course's language from the first paint.
