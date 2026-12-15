import { AVALANCHE, RACE } from "@fluency-arcade/core/config/game";
import {
  avalancheAt,
  avalanchePace,
  sledPose,
} from "@fluency-arcade/core/game/minigames/typing-race/avalanche";
import type { RaceState } from "@fluency-arcade/core/game/minigames/typing-race/race";
import type { Difficulty } from "@fluency-arcade/core/game/types";
import { useEffect, useState } from "react";

/** The scene moves on this often in a run: stepped, as all pixel motion is. */
const TICK_MS = 100;

/** STEEPER! shows this long from a checkpoint. */
const BAND_MS = 1_500;

/**
 * Avalanche run's chase as the scene and the HUD show it, from the run and
 * Typing race's clock: the gap, the catches, Stik's pose, and whether
 * STEEPER! or CAUGHT! is up. In a run it moves on every tick; before GO the
 * chase hasn't started, and at game over it is the run's end.
 */
export function useAvalanche(state: RaceState, difficulty: Difficulty) {
  const [now, setNow] = useState(0);
  const { phase, startedAt } = state;

  useEffect(() => {
    if (phase !== "playing") {
      return;
    }

    const id = window.setInterval(() => setNow(performance.now()), TICK_MS);

    return () => window.clearInterval(id);
  }, [phase]);

  const end = startedAt + RACE.runMs;
  // A tick from the run before can still be in `now` until this run's first.
  const at =
    phase === "playing"
      ? Math.min(end, Math.max(startedAt, now))
      : phase === "gameOver"
        ? end
        : startedAt;
  const chase = avalancheAt(
    state,
    avalanchePace(state.bestAtStart, difficulty),
    at,
  );
  const checkpointMs = AVALANCHE.checkpointsMs.at(chase.checkpoint - 1);
  const steeper =
    phase === "playing" &&
    checkpointMs != null &&
    at - startedAt - checkpointMs < BAND_MS
      ? chase.checkpoint
      : 0;

  return {
    chase,
    pose: phase === "playing" ? sledPose(state, chase.caughtAt, at) : "ride",
    /** The checkpoint STEEPER! is showing for; 0 when it isn't. */
    steeper,
    popped:
      phase === "playing" &&
      chase.caughtAt != null &&
      at - chase.caughtAt < AVALANCHE.dustedMs,
  };
}
