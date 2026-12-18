/**
 * Dance-off's beat (#827): Listening's fuse played as 16 beats, so a stage's
 * shorter fuse is a faster beat. Pure, so the duel's rules stay Listening's.
 */
import { DANCE_OFF, FUSE_TICK_FROM } from "../../../config/game.ts";
import type { PlayedRound } from "../../types.ts";

const MS_PER_MINUTE = 60_000;

/** The beat's exact tempo for a fuse: its 16 beats fill it. */
const exactBpm = (fuseMs: number) =>
  (DANCE_OFF.roundBeats * MS_PER_MINUTE) / fuseMs;

/** The BPM shown for a fuse (ms): 960 over its seconds, rounded. */
export const beatsPerMinute = (fuseMs: number): number =>
  Math.round(exactBpm(fuseMs));

/** The drum loop's playback rate for a fuse: the stage's beat over the loop's own. */
export const beatLoopRate = (fuseMs: number): number =>
  exactBpm(fuseMs) / DANCE_OFF.loopBpm;

/** How many pips by Stik flash red in the fuse's last quarter (#942): the last four beats. */
export const WARNING_PIPS = 2;

/**
 * Whether the last pips flash red with `fuseLit` fuse segments left: its last
 * quarter, where another game's fuse ticks. Dance-off has no ticks, as they
 * would fight the drum loop.
 */
export const pipsWarn = (fuseLit: number): boolean => fuseLit <= FUSE_TICK_FROM;

/** The longest run of right answers in a duel: game over's BEST COMBO. */
export function bestCombo(rounds: readonly PlayedRound[]): number {
  let best = 0;
  let run = 0;

  for (const { reason } of rounds) {
    run = reason === "correct" ? run + 1 : 0;
    best = Math.max(best, run);
  }

  return best;
}

/** The run of right answers the last round's miss just ended; 0 when it was right. */
export function comboLost(rounds: readonly PlayedRound[]): number {
  if (rounds.at(-1)?.reason === "correct") {
    return 0;
  }

  const before = rounds.slice(0, -1);
  const lastMiss = before.findLastIndex((r) => r.reason !== "correct");

  return before.length - 1 - lastMiss;
}
