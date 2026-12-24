import { DIFFICULTIES, DIRECTIONS } from "@fluency-arcade/core/config/game";
import {
  type ArcadeGame,
  nextStep,
} from "@fluency-arcade/core/features/arcade/arcadeGames";
import {
  type SettingRow,
  settingRow,
} from "@fluency-arcade/core/features/arcade/settingRow";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { useTranslations } from "next-intl";

import { type AnswerGame, useAnswerBy } from "./answerSettings";
import { useGameDifficulty, useSoloSettings } from "./soloSettings";

/** A setting's picture in the chip icon sheet (`public/brand/arcade/chip-icons.png`). */
export type ChipIcon = "swap" | "pick";

/**
 * The difficulty chip under START (#859, option A): every value's name, so
 * the chip is as wide as the widest, and the chosen one's place.
 */
export interface DifficultyChip {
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
};

/** A game's own difficulty (#823), its chip, and the value its HOW TO PLAY shows. */
export function useDifficultyChip(game: ArcadeGame) {
  const t = useTranslations();
  const { value, set } = useGameDifficulty(game);
  const chip: DifficultyChip = {
    label: t("difficulty.label"),
    names: DIFFICULTIES.map((d) => t(`difficulty.names.${d}`)),
    at: DIFFICULTIES.indexOf(value),
    onStep: () => {
      set(nextStep(DIFFICULTIES, value));
    },
  };

  return { chip, value };
}

/** Wordbies' direction, Word Strike's: base → target or back, by the languages' codes. */
export function useDirectionSetting(pack: LanguagePack): GameSetting {
  const t = useTranslations();
  const { direction, setDirection } = useSoloSettings();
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

/** A game's ANSWER BY (#839): every way the game has. */
export function useAnswerBySetting(game: AnswerGame): GameSetting {
  const t = useTranslations();
  const { value, steps, set } = useAnswerBy(game);

  return {
    label: t("readyChips.answerByLabel"),
    icon: "pick",
    ...settingRow({
      values: steps,
      open: steps,
      value,
      set,
      name: (v) => t(`readyChips.answerBy.${v}`),
    }),
  };
}
