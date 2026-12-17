import { AVALANCHE } from "@fluency-arcade/core/config/game";
import {
  runChase,
  sledPose,
} from "@fluency-arcade/core/game/minigames/typing-race/avalanche";
import type { RaceState } from "@fluency-arcade/core/game/minigames/typing-race/race";
import type { Difficulty } from "@fluency-arcade/core/game/types";

/** STEEPER! shows this long from a checkpoint. */
const BAND_MS = 1_500;

/**
 * Avalanche run's chase as the scene and the HUD show it, from the run and
 * Typing race's clock (`now`, its last tick): the gap, whether the snow
 * caught Stik, his pose, and whether STEEPER! or CAUGHT! is up. In a run it moves on every
 * tick; before GO the chase hasn't started, and at game over it is the run's
 * end.
 */
export function avalancheView(
  state: RaceState,
  difficulty: Difficulty,
  now: number,
) {
  const { phase, startedAt } = state;
  const at =
    phase === "playing"
      ? now
      : phase === "gameOver"
        ? (state.stoppedAt ?? startedAt)
        : startedAt;
  const chase = runChase(state, difficulty, at);
  const sinceCheckpoint =
    at - startedAt - chase.checkpoint * AVALANCHE.checkpointEveryMs;
  const steeper =
    phase === "playing" && chase.checkpoint > 0 && sinceCheckpoint < BAND_MS
      ? chase.checkpoint
      : 0;

  return {
    chase,
    pose: phase === "playing" ? sledPose(state, chase.caughtAt, at) : "ride",
    /** The checkpoint STEEPER! is showing for; 0 when it isn't. */
    steeper,
    /** CAUGHT! over the scene while Stik tumbles, before game over. */
    popped: phase === "playing" && chase.caughtAt != null,
  };
}
