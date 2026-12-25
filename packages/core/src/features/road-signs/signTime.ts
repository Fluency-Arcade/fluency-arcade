/**
 * Road signs' sign time (#1318): how long a sign stands in the middle of
 * the road. A plain function, the same in every app; relative imports keep
 * it loadable by `node --test`.
 */
import { ROAD_SIGNS } from "../../config/roadSigns.ts";
import type { Difficulty } from "../../game/types.ts";

/**
 * The sign time of a stage, in ms: the difficulty's at stage 1, then
 * `ROAD_SIGNS.stageShare` of the last each stage, to the hundredth of a
 * second (what the scene's chip shows), never under its shortest.
 */
export function signTime(stage: number, difficulty: Difficulty): number {
  const { startMs, floorMs } = ROAD_SIGNS.signMs[difficulty];
  const ms = startMs * ROAD_SIGNS.stageShare ** Math.max(0, stage - 1);

  return Math.max(floorMs, Math.round(ms / 10) * 10);
}
