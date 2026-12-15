import {
  DIFFICULTIES,
  DIRECTIONS,
  RACE_TEXTS,
} from "@fluency-arcade/core/config/game";
import { nextStep } from "@fluency-arcade/core/features/arcade/arcadeGames";
import type { RaceText } from "@fluency-arcade/core/game/minigames/typing-race/raceText";
import type { PackShell } from "@fluency-arcade/core/packs/types";
import { useTranslations } from "use-intl";

import { useSettings } from "@/features/settings/SettingsProvider";
import type { AppArcadeGame } from "@/game/minigames/mobileMinigames";

import type { ChipIcon } from "./chipIcons";

/** One setting's chip under START: its icon, its value and where that sits in its steps, and what a tap does. */
export interface Chip {
  /** The setting's name, for screen readers. */
  label: string;
  icon: ChipIcon;
  value: string;
  at: number;
  of: number;
  /** Steps to the next value, round from the last to the first. */
  onStep: () => void;
}

/** A setting's chip from its steps, its value and its setter. */
const chipOf = <T>(
  steps: readonly T[],
  value: T,
  set: (v: T) => void,
  shown: Omit<Chip, "at" | "of" | "onStep">,
): Chip => ({
  ...shown,
  at: steps.indexOf(value),
  of: steps.length,
  onStep: () => {
    set(nextStep(steps, value));
  },
});

/** A game's own difficulty (#823). */
export function useDifficultyChip(game: AppArcadeGame): Chip {
  const t = useTranslations();
  const { difficultyFor, setGameDifficulty } = useSettings();
  const value = difficultyFor(game);

  return chipOf(DIFFICULTIES, value, (d) => setGameDifficulty(game, d), {
    label: t("difficulty.label"),
    icon: "bars",
    value: t(`difficulty.names.${value}`),
  });
}

/** Typing race's or Listening's WORDS or SENTENCES; `label` names which. */
export function textChip(
  t: ReturnType<typeof useTranslations>,
  label: string,
  value: RaceText,
  set: (text: RaceText) => void,
): Chip {
  return chipOf(RACE_TEXTS, value, set, {
    label,
    icon: "text",
    value: t(`race.texts.${value}`),
  });
}

/** Wordbies' direction, Word Strike's: base → target or back, by the languages' codes. */
export function useDirectionChip(pack: PackShell): Chip {
  const t = useTranslations();
  const { direction, setDirection } = useSettings();
  const { base, target } = pack.meta;
  const [from, to] = direction === "toTarget" ? [base, target] : [target, base];

  return chipOf(DIRECTIONS, direction, setDirection, {
    label: t("readyChips.directionLabel"),
    icon: "swap",
    value: t("readyChips.direction", {
      from: from.code.toUpperCase(),
      to: to.code.toUpperCase(),
    }),
  });
}
