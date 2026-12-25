/**
 * A solo duel's clock rules, for the controller that runs its timers: how
 * much of the fuse is lit, and how long an outcome holds on screen.
 */
import { FUSE_SEGMENTS, RED_PEN, RULES } from "../config/game.ts";
import type { Outcome, Round } from "./types.ts";

/** The fuse segments still lit with `leftMs` of a round's `totalMs` to go; none once the time is up. */
export function fuseLitAt(leftMs: number, totalMs: number): number {
  return Math.max(0, Math.ceil((leftMs / totalMs) * FUSE_SEGMENTS));
}

/**
 * Whether fuse segment `index` is lit with `lit` segments left. The fuse burns
 * from both ends, so it shows `lit` rounded up to even: one segment left keeps
 * the middle pair lit until the time is up.
 */
export function fuseSegmentOn(index: number, lit: number): boolean {
  return Math.abs(index - (FUSE_SEGMENTS - 1) / 2) <= lit / 2;
}

/**
 * How long an outcome holds on screen before the next round or game over.
 * A wrong pair on a Matching pairs board has no answer to reveal (its tiles
 * just shake), and a Red pen miss reveals a whole sentence, which takes
 * longer to read than a word (#1326).
 */
export function holdMs(
  outcome: Outcome,
  { board, pen }: Pick<Round, "board" | "pen">,
): number {
  const reveal =
    outcome.reason === "timeout" || (outcome.reason === "wrong" && !board);

  if (reveal) {
    return pen ? RED_PEN.missHoldMs : RULES.revealMs;
  }

  return outcome.stageCleared ? RULES.stageClearMs : RULES.hitPauseMs;
}
