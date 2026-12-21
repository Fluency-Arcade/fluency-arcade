/**
 * When a Wordbies run next changes what it draws (#1116), so a device's run
 * clock renders only then rather than at every beat. Plain functions, the
 * same in every app; relative imports keep it loadable by `node --test`.
 */
import { WORDBIES } from "../../config/game.ts";
import { arrivesAt, type WordbiesState } from "./wordbies.ts";
import { closeFrom } from "./wordbiesDanger.ts";
import { nextHintAt } from "./wordbiesHints.ts";
import { waveSize } from "./wordbiesWaves.ts";

/** When the next Wordbie may set off: a spawn gap after the last, once it has walked clear; never while the wave has sent them all or the scene is full. */
function nextSpawnAt(state: WordbiesState): number {
  const last = state.walking.at(-1);

  if (
    state.sent >= waveSize(state.wave) ||
    state.walking.length >= WORDBIES.maxOnScreen
  ) {
    return Infinity;
  }

  return Math.max(
    state.nextSpawnAt,
    last ? last.spawnAt + state.room.gapShare * last.walkMs : -Infinity,
  );
}

/**
 * The earliest time anything a run draws changes: the next Wordbie setting
 * off, one arriving at Stik, its next hint letter, one getting close to
 * Stik (the danger pulse and groan), the WAVE band ending, the
 * stun or combo ending, a knockout or miss tag going. A time at or before
 * the run clock's last beat (`clockAt`) is due now. Infinity while nothing
 * is due: before GO, after game over and while paused.
 */
export function nextVisibleAt(state: WordbiesState): number {
  if (state.phase !== "playing" || state.pausedAt !== null) {
    return Infinity;
  }

  const { clockAt } = state;
  // A stun or combo that ended before the last beat changes nothing more.
  const ahead = (at: number) => (at > clockAt ? at : Infinity);

  return Math.min(
    nextSpawnAt(state),
    ...state.walking.flatMap((w) => [
      arrivesAt(w),
      nextHintAt(w, clockAt),
      ahead(closeFrom(w)),
    ]),
    state.bandUntil ?? Infinity,
    ahead(state.stunUntil),
    ahead(state.comboUntil),
    ...state.fallen.map((f) => f.at + WORDBIES.knockoutMs),
    ...state.reached.map((r) => r.at + WORDBIES.missTagMs),
  );
}
