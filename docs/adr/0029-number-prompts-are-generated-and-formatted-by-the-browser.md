# Number prompts are generated and formatted by the browser, not pack content

#772, 2026-12-14. **Numbers** trains hearing numbers in the pack's language: a time or a date is said, and the player types its digits. Writing number words for every pack (세 시 사십오 분, las tres y cuarenta y cinco) would be a set of spelling rules per language, the kind of language specifics ADR 0001 keeps out of code and that packs would have to carry by hand.

**The rules.** A **number prompt** is generated, not stored. `packages/core/src/game/minigames/numbers/numberPrompts.ts` draws one at random (a time, hour 0–23, a quarter hour before stage 3 and any minute from it; or a real day of this year), works out its answer digits (a time's hour on either clock), and deals rounds from it. It never touches `Intl`: core runs on Hermes, which lacks parts of it (the Wordbies crash). The app says each prompt with the platform's own `Intl.DateTimeFormat` in the pack's language (`numberSayer` in `apps/web/src/game/minigames/numbers/sayNumber.ts`) and hands the words back to core, which builds the round. The device voice reads them, as in Listening.

**What it keeps.** A number prompt has no pack id, no tier and no history: Numbers has no prompt kinds (`MINIGAME_PROMPT_KINDS`), so `keepsHistory` is false and a Numbers duel sends nothing to the round log, the Wordbook or stats, and reads no due or missed items. Its best score is kept like any minigame's, under `numbers`. The Gauntlet, versus, Arena and the daily challenge never deal it (`dealsInRuns`). No schema change.

## Considered options

- **Number words in each pack's JSON.** Rejected (Matt): hand-written spelling rules per language, and only what we wrote would ever be asked.
- **Type the number as words, or pick the spoken form.** Rejected (Matt): hearing it and typing the digits tests understanding without testing spelling.
- **Format in core with `Intl`.** Rejected: Hermes lacks parts of `Intl`, so core stays free of it and each app formats.
- **Number prompts as pack items with ids, kept in word history.** Rejected for now: they are endless and generated, so a per-item history means nothing; a later PR can add stats per kind if wanted.
