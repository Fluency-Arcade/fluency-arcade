/**
 * A Letter soup run as word history keeps it (#1290), and game over's LEFT
 * IN THE POT and FOUND lists. Plain functions, the same in every app;
 * relative imports keep it loadable by `node --test`.
 */
import { LETTER_SOUP } from "../../config/letterSoup.ts";
import type { Miss, PlayedRound } from "../../game/types.ts";
import { duelRecordOf } from "../duel/duelRecord.ts";
import type { SoupState } from "./soupRun.ts";

/**
 * A finished or abandoned run as word history keeps it (ADR 0008): a solo
 * Word Strike duel to the target language answered by PICK, as a Wordbies
 * run is kept, so a found word counts as FSRS's Hard (ADR 0039). Its score
 * is the run's own best score, so the duel keeps none. Null when there is
 * nothing to keep: a difficulty whose clue shows the word (copying a shown
 * word isn't recall), or a run with no word found or left yet.
 */
export function soupRecord(
  id: string,
  packId: string,
  state: SoupState,
  endedAt: number,
) {
  if (
    LETTER_SOUP.pots[state.difficulty].showsWord ||
    state.rounds.length === 0
  ) {
    return null;
  }

  return duelRecordOf(
    id,
    {
      packId,
      minigameId: "word-strike",
      direction: "toTarget",
      answerBy: "pick",
    },
    {
      score: 0,
      stage: state.bowl,
      startedAt: state.startedAt,
      rounds: state.rounds,
    },
    endedAt,
  );
}

/** The words left at a TIME UP, in the order they were: game over's LEFT IN THE POT. */
export const leftInPot = (state: SoupState): Miss[] =>
  state.rounds.filter((r): r is Miss => r.reason !== "correct");

/** The words the player found, in the order they did: game over's FOUND. */
export const foundWords = (state: SoupState): PlayedRound[] =>
  state.rounds.filter((r) => r.reason === "correct");
