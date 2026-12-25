/**
 * A Road signs run as word history keeps it (#1318). A plain function, the
 * same in every app; relative imports keep it loadable by `node --test`.
 */
import { duelRecordOf } from "../duel/duelRecord.ts";
import type { RoadSignsState } from "./roadSigns.ts";

/**
 * A finished or abandoned run as word history keeps it (ADR 0008): a solo
 * Word Strike duel from the target language to the base one answered by
 * PICK, as a Wordbies run is kept, so each sign is an answer on its word
 * and a right one counts as FSRS's Hard (ADR 0039). Its score is the run's
 * own best score, so the duel keeps none.
 */
export const roadSignsRecord = (
  id: string,
  packId: string,
  state: Pick<RoadSignsState, "stage" | "startedAt" | "rounds">,
  endedAt: number,
) =>
  duelRecordOf(
    id,
    {
      packId,
      minigameId: "word-strike",
      direction: "toBase",
      answerBy: "pick",
    },
    { ...state, score: 0 },
    endedAt,
  );
