import { DIFFICULTIES } from "@fluency-arcade/core/config/game";
import {
  type ArcadeGame,
  nextStep,
} from "@fluency-arcade/core/features/arcade/arcadeGames";
import type { Direction } from "@fluency-arcade/core/game/types";
import type { LanguagePack, PackShell } from "@fluency-arcade/core/packs/types";
import { useTranslations } from "next-intl";

import { useGameDifficulty, useSoloSettings } from "./soloSettings";

/**
 * A chip under START that a tap steps (#859, option A): every value's name,
 * so the chip is as wide as the widest, and the chosen one's place.
 */
export interface StepChip {
  label: string;
  names: readonly string[];
  at: number;
  /** Steps to the next value, round from the last to the first. */
  onStep: () => void;
}

/** A game's own difficulty (#823), its chip, and the value its HOW TO PLAY shows. */
export function useDifficultyChip(game: ArcadeGame) {
  const t = useTranslations();
  const { value, set } = useGameDifficulty(game);
  const chip: StepChip = {
    label: t("difficulty.label"),
    names: DIFFICULTIES.map((d) => t(`difficulty.names.${d}`)),
    at: DIFFICULTIES.indexOf(value),
    onStep: () => {
      set(nextStep(DIFFICULTIES, value));
    },
  };

  return { chip, value };
}

/** The directions in the language chip's order: answered in the base language, then the target. */
const LANGUAGE_STEPS = [
  "toBase",
  "toTarget",
] as const satisfies readonly Direction[];

/** The language a direction is answered in, by its name in capitals: KOREAN. */
export function answerName(pack: PackShell, direction: Direction): string {
  const { base, target } = pack.meta;
  const lang = direction === "toTarget" ? target : base;

  return lang.name.toLocaleUpperCase(base.code);
}

/** Wordbies' language chip (#1252, round 75 option C): the language answered in, which sets Word Strike's direction. */
export function useLanguageChip(pack: LanguagePack): StepChip {
  const t = useTranslations();
  const { direction, setDirection } = useSoloSettings();

  return {
    label: t("readyChips.languageLabel"),
    names: LANGUAGE_STEPS.map((d) => answerName(pack, d)),
    at: LANGUAGE_STEPS.indexOf(direction),
    onStep: () => {
      setDirection(nextStep(LANGUAGE_STEPS, direction));
    },
  };
}
