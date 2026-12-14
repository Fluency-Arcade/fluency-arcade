import {
  duelSounds,
  type SoundView,
} from "@fluency-arcade/core/features/sound/duelSounds";
import { useEffect, useEffectEvent, useRef } from "react";

import { usePlaySound } from "./usePlaySound";

/**
 * Plays a game's sound effects (ADR 0016): each change in what the game
 * shows plays the sounds core's `duelSounds` picks for it, once. A side
 * effect at the screen, so the reducer and the controllers' timing stay as
 * they are. The app has only solo games, so core's versus fields are always off.
 */
export function useDuelSounds({
  phase,
  count,
  fxKey,
  outcome,
  fuseLit,
  result,
}: Omit<SoundView, "versus" | "lockedOut">) {
  const prev = useRef<SoundView | null>(null);
  const playSound = usePlaySound();
  const play = useEffectEvent(playSound);

  useEffect(() => {
    const view = {
      versus: false,
      phase,
      count,
      fxKey,
      outcome,
      fuseLit,
      lockedOut: false,
      result,
    };

    for (const sound of duelSounds(prev.current, view)) {
      play(sound);
    }

    prev.current = view;
  }, [phase, count, fxKey, outcome, fuseLit, result]);
}
