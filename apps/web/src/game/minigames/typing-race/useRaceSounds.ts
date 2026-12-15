import { FUSE_SEGMENTS } from "@fluency-arcade/core/config/game";
import {
  type RaceState,
  timeBarLit,
} from "@fluency-arcade/core/game/minigames/typing-race/race";

import { useDuelSounds } from "@/features/sound/useDuelSounds";

/**
 * A run's sounds, as a duel's: the countdown, the clock ticking down as a
 * fuse would (its time bar is no longer drawn), and the end.
 */
export function useRaceSounds(state: RaceState, secondsLeft: number) {
  const { phase } = state;
  const lit =
    phase === "playing"
      ? timeBarLit(secondsLeft * 1000)
      : phase === "gameOver"
        ? 0
        : FUSE_SEGMENTS;

  useDuelSounds({
    phase,
    count: state.count,
    fxKey: 0,
    outcome: null,
    fuseLit: lit,
    result: phase === "gameOver" ? (state.newBest ? "win" : "lose") : null,
  });
}
