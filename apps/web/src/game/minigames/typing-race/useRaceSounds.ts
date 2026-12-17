import { FUSE_SEGMENTS } from "@fluency-arcade/core/config/game";
import type { RaceState } from "@fluency-arcade/core/game/minigames/typing-race/race";

import { useDuelSounds } from "@/features/sound/useDuelSounds";

/**
 * A run's sounds, as a duel's: the countdown and the end. No clock runs
 * down (#923), so no fuse ticks.
 */
export function useRaceSounds(state: RaceState) {
  const { phase } = state;

  useDuelSounds({
    phase,
    count: state.count,
    fxKey: 0,
    outcome: null,
    fuseLit: FUSE_SEGMENTS,
    result: phase === "gameOver" ? (state.newBest ? "win" : "lose") : null,
  });
}
