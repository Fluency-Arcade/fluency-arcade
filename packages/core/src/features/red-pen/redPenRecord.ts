/**
 * A Red pen run as word history keeps it (#1308). A plain function, the
 * same in every app; relative imports keep it loadable by `node --test`.
 */
import { duelRecordOf } from "../duel/duelRecord.ts";
import type { RedPenState } from "./redPenRun.ts";

/**
 * A finished or abandoned run as word history keeps it (ADR 0008): a solo
 * Gap Guard duel answered by PICK, as a Wordbies run is kept as a Word
 * Strike duel, so each round is a gap answer on the item its sentence
 * tests and a right one counts as FSRS's Hard (ADR 0039). What the player
 * gave is the tapped tile's text or `ALL_GOOD`. Its score is the run's own
 * best score, so the duel keeps none.
 */
export const redPenRecord = (
  id: string,
  packId: string,
  state: Pick<RedPenState, "stage" | "startedAt" | "rounds">,
  endedAt: number,
) => ({
  ...duelRecordOf(
    id,
    { packId, minigameId: "gap-guard", direction: null },
    { ...state, score: 0 },
    endedAt,
  ),
  answerBy: "pick" as const,
});
