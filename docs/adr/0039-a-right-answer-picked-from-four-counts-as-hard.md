# A right answer picked from four counts as Hard

Amends ADR 0027's "a right answer is Good" (#1246, 2026-12-23). Picking a word from four is easier than recalling it, yet both counted as FSRS's Good, so a word only ever picked was scheduled as far ahead as one typed. With EASY in the arcade about to mean picking (#1244), most of a new player's words would come back too late.

**The rule.** A right answer in a duel kept with `answerBy` PICK (#1210: Wordbies and Dance-off answered by PICK, and every Multiple choice duel) replays as FSRS's **Hard**, its own rating for a right answer that needed help. A miss is still Again. TYPE, BUILD, the games that keep no `answerBy` and games kept before it existed stay Good. A flashcard's own rating (ADR 0029) always wins.

**One place decides.** `AnswerRow` carries its duel's `answerBy`, and `cardAnswerOf` in `packages/core/src/game/fsrs/dueCards.ts` is the only code that turns a row into a rating. Every read that builds cards (`readAnswerRows`: the Wordbook, due cards, study decks and the Progress page) joins the round to its duel to select it. A flashcard's deck replays its answers as the server sends them, so its come-back times already count a picked answer as Hard.

**Nothing is stored.** Cards are worked out on read (ADR 0027), so there is no migration, and games kept since #1210 follow the rule at once. A round's outcome stays right or missed: every count that reads outcomes (right share, trouble words, best scores) is unchanged.

**Rejected.** A weight of our own (half a Good, a shorter interval): FSRS has no such input, and faking one would mean re-implementing its scheduler, which ADR 0027 rules out. Tuning FSRS per player stays out of scope.
