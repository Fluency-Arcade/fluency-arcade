/**
 * A Wordbie close to Stik (#941): past `WORDBIES.dangerFrom` of its walk, it
 * groans once, Stik trembles and the next heart to break pulses. Plain
 * functions, the same in every app.
 */
import { WORDBIES } from "../../config/game.ts";
import type { Wordbie, WordbiesState } from "./wordbies.ts";

/** When Wordbie `w` gets close to Stik: once it has walked `WORDBIES.dangerFrom` of its walk. */
export const closeFrom = (w: Wordbie) =>
  w.spawnAt + w.walkMs * WORDBIES.dangerFrom;

/** Whether Wordbie `w` is close to Stik at `at` (`closeFrom`). */
export const closeAt = (w: Wordbie, at: number) => at >= closeFrom(w);

/** Whether a walking Wordbie is close to Stik at the run clock's last beat: Stik trembles and the next heart to break pulses. */
export const inDanger = (state: WordbiesState) =>
  state.walking.some((w) => closeAt(w, state.clockAt));
