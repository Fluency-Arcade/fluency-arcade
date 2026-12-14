# Flashcard ratings feed the same FSRS cards

Supersedes ADR 0027's "no Hard or Easy" (#764, 2026-12-14). Study mode adds flashcards: the player sees a prompt, flips the card and rates how well they knew it, as in Anki. Games answer right or wrong; a flashcard has no answer to check, so the player's own **rating** is what FSRS needs.

**Ratings.** Four, as in Anki: AGAIN, HARD, GOOD, EASY (`RATINGS` in `packages/core/src/game/fsrs/cardOf.ts`). Each is kept on its `round_result` row in a new nullable `rating` column (migration `0020_flashcard_rating`, additive, ADR 0014); every game's row keeps it null. The row's outcome stays right or missed: AGAIN is `wrong`, the other three `correct`, so every count that reads outcomes (item stats, the Wordbook's right answers, trouble words) treats a flashcard like any round.

**Cards.** `cardOf` replays a row with a rating as that FSRS rating, and every other row as before (right is Good, a miss is Again). Flashcards ask in the existing to-target and to-base prompt kinds, so a word's flashcard and its Word Strike answers make one card. `cardOf`'s module stays the only caller of `ts-fsrs`: the rating buttons' come-back times are its own preview (`comeBackTimes`), with no intervals worked out anywhere else.

**Sessions.** A flashcard session is a normal `duel` record (minigame `flashcards`, mode `solo`, the direction chosen), one round per rating. The server checks that every flashcard round has a rating that fits its outcome and that no game's round has one (`ratingFits`). A self-rated flashcard moves no challenge rating (ADR 0024). The session rules (flip, rate, an AGAIN card back after 3 others) are the pure `studyReducer` in `packages/core/src/features/study/flashcards.ts`.

## Considered options

- **A new prompt kind for flashcards.** Rejected (bot, agreed in #764): flashcard and Word Strike answers would make two cards of one word, and every prompt-kind list would grow.
- **Ratings worked out from answer time, as a game would.** Rejected: a flashcard isn't typed, so there is no answer to time, only the flip.
- **Store card state in a table.** Still left for later, as ADR 0027 says.
