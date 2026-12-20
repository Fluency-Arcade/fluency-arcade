# The player language picks the courses, and the interface follows the course

#1059, 2026-12-20. Replaces ADR 0023 and amends ADR 0001.

English for Korean speakers (`en-ko`) is built from the shared English course and its Korean layer (ADR 0036), so a second base language now costs one layer, not a second copy of a pack. The game shows it, with a Korean interface, to players who speak Korean (decision: Matt, 2026-12-20).

**The player language.** The language the player speaks is the account's saved **I SPEAK** if it has one, else the highest-ranked language in the browser's `Accept-Language` that has interface text (`ko`, `ko-KR` → Korean), else English, which is also what a request with no header (a crawler) gets (`playerLang` in `packages/core/src/i18n/interfaceLangs.ts`). It is kept in one nullable `player_lang` column on the account's `user` row (migration `0024_player_lang`); a guest has no setting and always follows the browser. I SPEAK is a row in the account menu, under the username, and opens a dialog with one toggle per interface language, each named in its own language, and SAVE. Saving updates the account and, if the chosen course isn't learned from the new language, opens the language step.

**The language step lists only the player language's courses, in that language** (`coursesFor(lang)` in `packages/core/src/packs/index.ts`). A Korean speaker sees one tile, English, centred; an English speaker the six courses learned from English. Its heading, CONTINUE, BACK, each tile's second line (the target language named in the base language: a layer's `targetName`, 영어) and the legal links are in the player language, and the big line stays the language's own name. The step stays at `/` even with one course: it is where a course is chosen, and `/` stays indexed. Its static shell shows the English courses' tiles with their words held unseen, until the hole knows the player language.

**The interface follows the chosen course's base language.** next-intl's request config (`apps/web/src/i18n/request.ts`) takes the locale from the `wd-pack` cookie's course and loads only that language's messages; a screen inside a course wraps its hole in `CourseScreen`, which gives the client the course's messages (`InterfaceText`) and sets `<html lang>` and the text's `lang`, `dir` and word-break. There is still no separate interface setting: I SPEAK picks which courses are offered, and choosing a course chooses the interface. Pages outside a course (privacy, terms, credits, `/learn`, error pages) and every static shell stay English: they name English (`getShellTranslations`, `getTranslationsIn(locale)`), which reads no cookie, so the shell stays static (ADR 0011). The shell's words are held unseen (transparent text in the skeleton's or the shell's class) until the hole streams in, so a Korean course never flashes English; they keep the words' place, so nothing moves.

**Every interface language has every message.** `packages/core/src/i18n/ko.ts` is checked against `en.ts`'s shape (`satisfies InterfaceText`), so a missing or extra key fails the type check, and a PR that adds or changes interface text writes it in every interface language file. Korean copy is plain polite Korean (해요체); game names are translated.

**Not yet:** the mobile app keeps the English courses and English interface (#1060); other interface languages (#1062–#1066); `/learn` pages and the site's copy keep to the courses learned from English until the Korean speakers' pages are built (#1067); emails stay English.

## Considered options

- **A separate interface language setting.** Rejected: the course already says which language its player reads; a second setting could disagree with it.
- **Take the interface from the player language, not the course.** Rejected: a course's meanings, notes and feedback are written in its base language, so its interface is too, and a course chosen before I SPEAK changed still reads as one language until the language step offers the new ones.
- **A `[lang]` URL segment.** Rejected again (ADR 0001): every page would need a copy per language, and the course cookie already decides.
- **Skip the language step when only one course fits.** Rejected: the step is where a course is chosen and named, and `/` stays the one entry for every player.
