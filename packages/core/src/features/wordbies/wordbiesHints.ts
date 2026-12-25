/**
 * The letters a Wordbie's tag fills in as it nears Stik (#663), so a player
 * who doesn't know the word still learns it. Plain functions, the same in
 * every app; relative imports keep it loadable by `node --test`.
 */
import { MEANINGS_JOIN, WORDBIES } from "../../config/game.ts";
import type { LangText, Round } from "../../game/types.ts";
import { graphemes } from "../../lib/graphemes.ts";
import { withoutClarifier } from "../../lib/matching.ts";
import type { Wordbie } from "./wordbies.ts";

/** A letter (or digit) the tag can hide; spaces and punctuation always show. */
const isLetter = (grapheme: string) => /[\p{L}\p{N}]/u.test(grapheme);

/** How many letters a tag can hide in `answer`, counted by grapheme, leaving out its bracket. */
export const letterCount = (answer: string): number =>
  graphemes(withoutClarifier(answer)).filter(isLetter).length;

/**
 * The answer a tag fills in for `round`: one of those it reveals, so the
 * line stays short enough to read (#1329); the first with two or more
 * letters, as a tag never shows a whole answer and so none of a one-letter
 * one ("水 / みず" fills in みず), else the first. Any accepted answer still
 * knocks it out, and its tag after a miss lists them all (`heldTag`).
 */
export function hintAnswer(round: Round): string {
  const answers = round.reveal.text.split(MEANINGS_JOIN).map(withoutClarifier);

  return answers.find((a) => letterCount(a) >= 2) ?? answers[0];
}

/**
 * How many of a Wordbie's answer letters (`hintAnswer`, counted by
 * grapheme) its tag shows at `at`: none for the first `hintFrom` of its walk,
 * then one more at even steps, so the last is still hidden at Stik. None
 * ever on a tag that doesn't fill in (PICK, #977, or HARD, #1252).
 */
export function hintLetters(wordbie: Wordbie, at: number): number {
  const letters = letterCount(hintAnswer(wordbie.round));
  const from = wordbie.walkMs * WORDBIES.hintFrom;
  const walked = at - wordbie.spawnAt;

  if (!wordbie.fillsIn || letters < 2 || walked < from) {
    return 0;
  }

  const step = (wordbie.walkMs - from) / (letters - 1);

  return Math.min(letters - 1, Math.floor((walked - from) / step) + 1);
}

/** When a Wordbie's tag shows its next letter after `at`; Infinity once it shows all it will (`hintLetters`). */
export function nextHintAt(wordbie: Wordbie, at: number): number {
  const letters = letterCount(hintAnswer(wordbie.round));
  const shown = hintLetters(wordbie, at);

  if (!wordbie.fillsIn || shown >= letters - 1) {
    return Infinity;
  }

  const from = wordbie.walkMs * WORDBIES.hintFrom;
  const step = (wordbie.walkMs - from) / (letters - 1);

  return wordbie.spawnAt + from + shown * step;
}

/**
 * `answer` without its bracket, which isn't typed (#1216), with each letter
 * after the first `shown` drawn as `_`: "to lose (a game)" at 3 is "to l___".
 */
export function maskedAnswer(answer: string, shown: number): string {
  let letters = 0;

  return graphemes(withoutClarifier(answer))
    .map((g) => (isLetter(g) && ++letters > shown ? "_" : g))
    .join("");
}

/** The answer a walking Wordbie's tag shows at `at` (`hintAnswer`), a `_` for each letter still hidden; null before its first letter. */
export function hintAt(wordbie: Wordbie, at: number): string | null {
  const shown = hintLetters(wordbie, at);

  return shown > 0 ? maskedAnswer(hintAnswer(wordbie.round), shown) : null;
}

/** A knockout's points: 1, or 0 once its tag shows a letter. */
export const knockoutPoints = (wordbie: Wordbie, at: number): number =>
  hintLetters(wordbie, at) > 0 ? 0 : 1;

/** What a knocked-out or arrived Wordbie's tag shows: its answer, or only its prompt when its tag never shows the answer (PICK, #977). */
export const heldTag = (wordbie: Wordbie): LangText =>
  wordbie.showsAnswer ? wordbie.round.reveal : wordbie.round.prompt;
