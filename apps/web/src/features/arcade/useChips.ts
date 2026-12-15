import {
  DIFFICULTIES,
  DIRECTIONS,
  RACE_TEXTS,
  WORDS_FROM,
} from "@fluency-arcade/core/config/game";
import { nextStep } from "@fluency-arcade/core/features/arcade/arcadeGames";
import type { RaceText } from "@fluency-arcade/core/game/minigames/typing-race/raceText";
import type { WordsFrom } from "@fluency-arcade/core/game/types";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { useTranslations } from "next-intl";

import {
  type DifficultyGame,
  useGameDifficulty,
  useSoloSettings,
} from "./soloSettings";
import { useWordsFrom, type WordMixGame } from "./wordsFrom";

/** A chip's picture in the chip icon sheet (`public/brand/arcade/chip-icons.png`). */
export type ChipIcon = "bars" | "text" | "book" | "swap";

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

/** A game's own difficulty (#823), and the value its HOW TO PLAY shows. */
export function useDifficultyChip(game: DifficultyGame) {
  const t = useTranslations();
  const { value, set } = useGameDifficulty(game);
  const chip = chipOf(DIFFICULTIES, value, set, {
    label: t("difficulty.label"),
    icon: "bars",
    value: t(`difficulty.names.${value}`),
  });

  return { chip, value };
}

/** Avalanche run's or Dance-off's WORDS or SENTENCES; `label` names which. */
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

/** Each step's name, NEW to WORDBOOK. */
const STEP_NAMES = {
  0: "allNew",
  25: "quarter",
  50: "half",
  75: "threeQuarters",
  100: "allWordbook",
} as const satisfies Record<WordsFrom, string>;

/** A game's own WORDS FROM: an account's only, so null for a guest, who has no Wordbook. */
export function useWordsFromChip(
  game: WordMixGame,
  pack: LanguagePack,
  signedIn: boolean,
): Chip | null {
  const t = useTranslations();
  const wordsFrom = useWordsFrom(game, pack.meta.id, pack, signedIn);

  return (
    wordsFrom &&
    chipOf(WORDS_FROM, wordsFrom.value, wordsFrom.set, {
      label: t("wordsFrom.label"),
      icon: "book",
      value: t(`wordsFrom.steps.${STEP_NAMES[wordsFrom.value]}`),
    })
  );
}

/** Wordbies' direction, Word Strike's: base → target or back, by the languages' codes. */
export function useDirectionChip(pack: LanguagePack): Chip {
  const t = useTranslations();
  const { direction, setDirection } = useSoloSettings();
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
