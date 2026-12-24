import { DIFFICULTIES, DIRECTIONS } from "@fluency-arcade/core/config/game";
import { nextStep } from "@fluency-arcade/core/features/arcade/arcadeGames";
import {
  type SettingRow,
  settingRow,
} from "@fluency-arcade/core/features/arcade/settingRow";
import type { PackShell } from "@fluency-arcade/core/packs/types";
import { useTranslations } from "use-intl";

import { useSettings } from "@/features/settings/SettingsProvider";
import type { AppArcadeGame } from "@/game/minigames/mobileMinigames";

import type { ChipIcon } from "./chipIcons";

/**
 * The difficulty chip under START (#881, the web's #859): every value's
 * name, so the chip is as wide as the widest, and the chosen one's place.
 */
export interface DifficultyChip {
  /** The setting's name, for screen readers. */
  label: string;
  names: readonly string[];
  at: number;
  /** Steps to the next difficulty, round from HARD to EASY. */
  onStep: () => void;
}

/** One setting in a game's SETTINGS pop-up: its row, named, with its chip icon. */
export type GameSetting = SettingRow & {
  label: string;
  icon: ChipIcon;
  /** Its options in a grid of this many to a row (TOPIC's), else side by side. */
  cols?: number;
};

/** A game's own difficulty (#823). */
export function useDifficultyChip(game: AppArcadeGame): DifficultyChip {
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

/** Wordbies' direction, Word Strike's: base → target or back, by the languages' codes. */
export function useDirectionSetting(pack: PackShell): GameSetting {
  const t = useTranslations();
  const { direction, setDirection } = useSettings();
  const { base, target } = pack.meta;

  return {
    label: t("readyChips.directionLabel"),
    icon: "swap",
    ...settingRow({
      values: DIRECTIONS,
      open: DIRECTIONS,
      value: direction,
      set: setDirection,
      name: (v) => {
        const [from, to] = v === "toTarget" ? [base, target] : [target, base];

        return t("readyChips.direction", {
          from: from.code.toUpperCase(),
          to: to.code.toUpperCase(),
        });
      },
    }),
  };
}
