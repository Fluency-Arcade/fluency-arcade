import { DIFFICULTIES } from "@fluency-arcade/core/config/game";
import {
  answerName,
  LANGUAGE_STEPS,
} from "@fluency-arcade/core/features/arcade/answerLanguage";
import { nextStep } from "@fluency-arcade/core/features/arcade/arcadeGames";
import type { PackShell } from "@fluency-arcade/core/packs/types";
import { useTranslations } from "use-intl";

import { useSettings } from "@/features/settings/SettingsProvider";
import type { AppArcadeGame } from "@/game/minigames/mobileMinigames";

/**
 * A chip under START that a tap steps (#881, the web's #859): every
 * value's name, so the chip is as wide as the widest, and the chosen one's
 * place.
 */
export interface StepChip {
  /** The setting's name, for screen readers. */
  label: string;
  names: readonly string[];
  at: number;
  /** Steps to the next value, round from the last to the first. */
  onStep: () => void;
}

/** A game's own difficulty (#823). */
export function useDifficultyChip(game: AppArcadeGame): StepChip {
  const t = useTranslations();
  const { difficultyFor, setGameDifficulty } = useSettings();
  const value = difficultyFor(game);

  return {
    label: t("difficulty.label"),
    names: DIFFICULTIES.map((d) => t(`difficulty.names.${d}`)),
    at: DIFFICULTIES.indexOf(value),
    onStep: () => {
      setGameDifficulty(game, nextStep(DIFFICULTIES, value));
    },
  };
}

/** Wordbies' language chip (#1253, the web's #1252, round 75 option C): the language answered in, which sets Word Strike's direction. */
export function useLanguageChip(pack: PackShell): StepChip {
  const t = useTranslations();
  const { direction, setDirection } = useSettings();

  return {
    label: t("readyChips.languageLabel"),
    names: LANGUAGE_STEPS.map((d) => answerName(pack, d)),
    at: LANGUAGE_STEPS.indexOf(direction),
    onStep: () => {
      setDirection(nextStep(LANGUAGE_STEPS, direction));
    },
  };
}
