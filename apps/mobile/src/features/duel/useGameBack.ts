import { backToReady } from "@fluency-arcade/core/game/back";
import type { Phase } from "@fluency-arcade/core/game/types";
import { useEffect, useEffectEvent } from "react";
import { BackHandler, Keyboard } from "react-native";
import { useTranslations } from "use-intl";

/**
 * A game's BACK (#1175): in a game with `settings`, from a round or game
 * over, back to its ready screen (`toReady`), and Android's back button does
 * the same; on the ready screen, `onBack` leaves, as the back button does
 * there. The swipe back is off on game screens (`GAME` in the root layout).
 * The keyboard goes down with the round: the ready screen's answer row is
 * disabled. `label` names BACK while it goes to the ready screen; undefined
 * while it leaves, for the screen's own name.
 */
export function useGameBack(
  phase: Phase,
  settings: boolean,
  onBack: () => void,
  toReady: () => void,
): { back: () => void; label: string | undefined } {
  const t = useTranslations();
  const steps = backToReady(phase, settings);
  const stepBack = () => {
    Keyboard.dismiss();
    toReady();
  };
  const stepBackFromEffect = useEffectEvent(stepBack);

  useEffect(() => {
    if (!steps) {
      return;
    }

    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      stepBackFromEffect();

      return true;
    });

    return () => sub.remove();
  }, [steps]);

  return steps
    ? { back: stepBack, label: t("nav.backToReadyAria") }
    : { back: onBack, label: undefined };
}
