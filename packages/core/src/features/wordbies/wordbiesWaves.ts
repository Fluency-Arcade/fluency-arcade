/**
 * Wordbies' waves (#595): how many each sends and how fast they come, by
 * difficulty and ANSWER BY (#858). Relative imports keep it loadable by
 * `node --test`.
 */
import { DIFFICULTY_TIME, WORDBIES } from "../../config/game.ts";
import type { AnswerBy, Difficulty } from "../../game/types.ts";

/** One wave: how many Wordbies it sends, how long each walks to Stik, and the time between two setting off. */
export interface Wave {
  size: number;
  walkMs: number;
  spawnGapMs: number;
}

/** How many Wordbies wave `n` (from 1) sends: more each wave, at every difficulty. */
export const waveSize = (n: number): number =>
  WORDBIES.firstWave + (n - 1) * WORDBIES.waveStep;

/**
 * Wave `n` (from 1): more Wordbies each wave, walking faster and closer
 * together, down to the floors. The times are TYPE's on NORMAL, PICK's a
 * share of them, all scaled by the difficulty's time (#858).
 */
export function waveOf(
  n: number,
  difficulty: Difficulty,
  answerBy: AnswerBy,
): Wave {
  const steps = n - 1;
  const scale =
    DIFFICULTY_TIME[difficulty] *
    (answerBy === "pick" ? WORDBIES.pickShare : 1);
  const timed = (startMs: number, stepMs: number, floorMs: number) =>
    Math.round(Math.max(floorMs, startMs - steps * stepMs) * scale);

  return {
    size: waveSize(n),
    walkMs: timed(WORDBIES.walkMs, WORDBIES.walkStepMs, WORDBIES.walkFloorMs),
    spawnGapMs: timed(
      WORDBIES.spawnGapMs,
      WORDBIES.spawnStepMs,
      WORDBIES.spawnFloorMs,
    ),
  };
}
