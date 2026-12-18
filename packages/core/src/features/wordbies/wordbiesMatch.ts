/**
 * Which Wordbie an answer knocks out, what a wrong one shows, and dealing Wordbies that never share
 * an answer on screen. Plain functions with Word Strike's rounds and its
 * accepted-answer rule; relative imports keep it loadable by `node --test`.
 */
import { sameAnswer } from "../../game/minigames/shared/sameAnswer.ts";
import type { Round, RoundDraw } from "../../game/types.ts";
import { isAcceptedAnswer } from "../../lib/matching.ts";
import { findItem } from "../../packs/index.ts";
import type { LanguagePack, WordItem } from "../../packs/types.ts";
import {
  arrivesAt,
  pickedWordbie,
  type Wordbie,
  type WordbiesState,
} from "./wordbies.ts";

/**
 * Rounds drawn before a spawn gives up for now: enough to get past the few
 * that clash with the Wordbies on screen, and a pool too small to deal
 * without a clash just sends the next Wordbie later.
 */
const DEAL_TRIES = 20;

/** The Wordbie `given` knocks out: one whose word it is an accepted answer for (Word Strike's rule), the closest to Stik if several are. Null when none. */
export function wordbieHit(
  pack: LanguagePack,
  walking: readonly Wordbie[],
  given: string,
): number | null {
  const hits = walking
    .filter(({ round }) =>
      isAcceptedAnswer(
        given,
        round.accepted,
        pack.matching,
        round.answerLang.code,
      ),
    )
    // `filter` makes a new array, so `sort` leaves the run's list alone
    // (React Native's Hermes has no `toSorted`).
    .sort((a, b) => arrivesAt(a) - arrivesAt(b));

  return hits.at(0)?.id ?? null;
}

/** The wrong answer to show struck, as of the run clock: only while it still locks the input (round 68). */
export const struckAnswer = (state: WordbiesState): string | null =>
  state.clockAt < state.stunUntil ? state.wrongGiven : null;

/**
 * The Wordbie PICK shows four answers for: while a wrong pick is struck, the
 * one it cleared, so the pick shows as wrong among its four (#977); then the
 * one closest to Stik (`pickedWordbie`). Null while none walks.
 */
export function picksFor(state: WordbiesState): Wordbie | null {
  const last = state.fallen.at(-1);

  return last?.wrong && struckAnswer(state) !== null
    ? last.wordbie
    : pickedWordbie(state.walking);
}

const wordOf = (pack: LanguagePack, round: Round): WordItem | undefined => {
  const item = findItem(pack, round.itemId);

  return item?.kind === "word" ? item : undefined;
};

/** Whether `round` would put a second Wordbie with the same item, or one sharing an accepted answer (`sameAnswer`), on screen. */
function clashes(
  pack: LanguagePack,
  walking: readonly Wordbie[],
  round: Round,
): boolean {
  const word = wordOf(pack, round);

  return walking.some((w) => {
    if (w.round.itemId === round.itemId) {
      return true;
    }

    const other = wordOf(pack, w.round);

    return word != null && other != null && sameAnswer(pack, word, other);
  });
}

/** The next round from the draw that clashes with no Wordbie on screen, or null if none turns up in a few tries. */
export function dealWordbie(
  pack: LanguagePack,
  draw: RoundDraw,
  walking: readonly Wordbie[],
): Round | null {
  for (let i = 0; i < DEAL_TRIES; i++) {
    const round = draw.next();

    if (!clashes(pack, walking, round)) {
      return round;
    }
  }

  return null;
}
