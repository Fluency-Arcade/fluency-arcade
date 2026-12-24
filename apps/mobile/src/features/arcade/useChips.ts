import {
  DIFFICULTIES,
  DIRECTIONS,
  RACE_TEXTS,
} from "@fluency-arcade/core/config/game";
import { nextStep } from "@fluency-arcade/core/features/arcade/arcadeGames";
import {
  type SettingRow,
  settingRow,
} from "@fluency-arcade/core/features/arcade/settingRow";
import type { RaceText } from "@fluency-arcade/core/game/minigames/typing-race/raceText";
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

/**
 * Listening's WORDS or SENTENCES; `label` names which.
 * `open` is the texts the game plays now: WORDS alone greys SENTENCES.
 */
export function textSetting(
  t: ReturnType<typeof useTranslations>,
  label: string,
  {
    value,
    set,
    open,
  }: {
    value: RaceText;
    set: (text: RaceText) => void;
    open: readonly RaceText[];
  },
): GameSetting {
  return {
    label,
    icon: "text",
    ...settingRow({
      values: RACE_TEXTS,
      open,
      value,
      set,
      name: (v) => t(`race.texts.${v}`),
    }),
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
