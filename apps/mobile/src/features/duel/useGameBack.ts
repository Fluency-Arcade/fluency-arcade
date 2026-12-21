import { backToReady } from "@fluency-arcade/core/game/back";
import type { Phase } from "@fluency-arcade/core/game/types";
import { useEffect, useEffectEvent } from "react";
import { BackHandler } from "react-native";

/**
 * A game's BACK (#1175): in a game with `settings`, from a round or game
 * over, back to its ready screen (`toReady`), and Android's back button does
 * the same; on the ready screen, `onBack` leaves, as the back button does
 * there. The swipe back is off on game screens (`GAME` in the root layout).
 */
export function useGameBack(
  phase: Phase,
  settings: boolean,
  onBack: () => void,
  toReady: () => void,
): () => void {
  const steps = backToReady(phase, settings);
  const stepBack = useEffectEvent(toReady);

  useEffect(() => {
    if (!steps) {
      return;
    }

    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      stepBack();

      return true;
    });

    return () => sub.remove();
  }, [steps]);

  return steps ? toReady : onBack;
}
