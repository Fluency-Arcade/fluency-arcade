/**
 * A Wordbies run coming back from a pause while the tab was hidden, the
 * reducer's `resume`. Plain, so it can be tested in Node.
 */
import type { WordbiesState } from "./wordbies.ts";

/** Back from a pause: every time still ahead, and the run's start, move on by its length, so the run carries on where it stopped. */
export function resumed(state: WordbiesState, at: number): WordbiesState {
  if (state.pausedAt === null) {
    return state;
  }

  const d = at - state.pausedAt;

  return {
    ...state,
    pausedAt: null,
    resumedAt: at,
    startedAt: state.startedAt + d,
    nextSpawnAt: state.nextSpawnAt + d,
    stunUntil: state.stunUntil + d,
    comboUntil: state.comboUntil + d,
    bandUntil: state.bandUntil === null ? null : state.bandUntil + d,
    walking: state.walking.map((w) => ({ ...w, spawnAt: w.spawnAt + d })),
    clockAt: state.clockAt + d,
    fallen: state.fallen.map((f) => ({ ...f, at: f.at + d })),
    reached: state.reached.map((r) => ({ ...r, at: r.at + d })),
  };
}
