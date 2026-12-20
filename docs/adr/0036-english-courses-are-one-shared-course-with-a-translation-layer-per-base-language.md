# English courses are one shared course with a translation layer per base language

#402, 2026-12-19.

Courses for people whose first language isn't English (English for Korean speakers, for Spanish speakers, and so on) all teach the same English: the same words, tiers, topics, gap sentences, grammar points, phrases, story scenes, made-up words and number spelling. Written as one hand-made pack per pair, each would copy that English and drift from the others.

**One shared course, a layer per base language** (decision: Matt, 2026-12-19). The **shared course** (`packages/core/src/packs/en/`) holds the English side of every English course, with no base-language text: `meta.json` (English as the target language, the flag, Numbers' words for plus and minus), `words.json`, `phrases.json`, `grammar.json` and `gaps.json` with no `base` or `translation`, `scenes.json` with no scene `name`, line `base` or breakdown `base` and `note`, `matching.json` (how typed English is matched), `numberWords.ts` (English number spelling) and, once it has some (#1061), `madeUp.json`. A **translation layer** (`packages/core/src/packs/en-<base>/`) holds only what is in its base language, each file keyed by the shared entry's id: `meta.json` (the pack id, the base language, fonts, credits), `feedback.json`, words' and phrases' `base` answers, grammar's `base`, gaps' `translation`, each scene's `name` and its lines' `base` and breakdown `base` and `note` in the shared course's order, `notes.json`, and optionally `matching.json` for typed base-language answers, joined over the shared course's language by language.

**The registry joins them** (`packages/core/src/packs/course.ts`). An `en-<base>` entry's shell, `loadContent` and `loadScenes` join the shared course with its layer into the `LanguagePack`, `PackContent` and `Scene` shapes a hand-written pack gives, and its `spellNumber` is the shared course's. Games, server data and the mobile app read the same shapes as before; no second pack format reaches game code. The shell stays small and always bundled; the shared course and the layer load in the pack's content chunk.

**Pack ids stay one per pair** (`en-ko`, `en-es`, ...). Word history, best scores, the Wordbook and progress are kept per pack, so they work unchanged, and the shared course is not a pack a player can choose. Entry ids are the shared course's, and moving `en-ko` over kept its ids (some name the Korean meaning, `water.물`: ids are never changed, ADR 0007); a new shared entry's id is from its English alone (`pnpm packs:ids`).

**A layer translates everything.** `pnpm check:packs` checks the shared course and each layer against their schemas, then fails if a layer leaves out an entry the shared course has (a retired one needs none, and a retired entry with no translation is left out of that course), has an id the course doesn't have, or leaves a scene line or breakdown part untranslated (`layerProblems`). The joined pack is then checked like any other. So a course never shows English where its base language should be, and a new shared English entry lands with its translation in every layer, in the same PR.

**Only English courses use it.** The forward packs (Korean for English speakers and the rest) stay hand-written: each is the only course teaching its language.

This amends ADR 0001 (a pack is still data read through one registry, but an English course's data is in two folders) and ADR 0023 (the hidden `en-ko` pack is now the shared course plus its Korean layer; it stays hidden until #1059).

## Considered options

- **A hand-written pack per pair.** Rejected: the English would be copied into every pair and drift.
- **A second pack format that games read.** Rejected: every game, the server and the mobile app would have to know it; joining in the registry keeps them on one shape.
- **Let a layer leave entries untranslated and fall back to English.** Rejected: the player would see English where their own language should be.
