import {
  type ArcadeSoundView,
  arcadeSoundView,
  type DuelSoundPicker,
} from "@fluency-arcade/core/features/sound/arcadeDuelSounds";
import { duelSounds } from "@fluency-arcade/core/features/sound/duelSounds";
import type { DuelState } from "@fluency-arcade/core/game/duel";
import { useEffect, useEffectEvent, useRef } from "react";

import { usePlaySound } from "./usePlaySound";

/**
 * A solo duel's sounds, the daily challenge's included (ADR 0016): each
 * change in what the duel shows plays the sounds `pick` chooses for it, once
 * (a duel's, or an arcade game's own, as Ticket office's).
 */
export function useSoloDuelSounds(
  state: DuelState,
  fuseLit: number,
  pick: DuelSoundPicker = duelSounds,
) {
  const prev = useRef<ArcadeSoundView | null>(null);
  const playSound = usePlaySound();
  const play = useEffectEvent(playSound);
  const { phase, count, fxKey, outcome, result, combo, comboLost } =
    arcadeSoundView(state, fuseLit);

  useEffect(() => {
    const next = {
      phase,
      count,
      fxKey,
      outcome,
      fuseLit,
      result,
      combo,
      comboLost,
    };

    for (const sound of pick(prev.current, next)) {
      play(sound);
    }

    prev.current = next;
  }, [phase, count, fxKey, outcome, fuseLit, result, combo, comboLost, pick]);
}
