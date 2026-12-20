import {
  ANSWER_IN,
  DIFFICULTIES,
  DIRECTIONS,
  RACE_TEXTS,
  WORDS_FROM,
} from "@fluency-arcade/core/config/game";
import { answerBySteps } from "@fluency-arcade/core/features/arcade/answerBy";
import {
  type ArcadeGame,
  nextStep,
} from "@fluency-arcade/core/features/arcade/arcadeGames";
import {
  type SettingRow,
  settingRow,
} from "@fluency-arcade/core/features/arcade/settingRow";
import type { RaceText } from "@fluency-arcade/core/game/minigames/typing-race/raceText";
import type { WordsFrom } from "@fluency-arcade/core/game/types";
import { TOPICS } from "@fluency-arcade/core/packs/topics";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { useTranslations } from "next-intl";

import { type AnswerGame, useAnswerBy, useAnswerIn } from "./answerSettings";
import { useGameDifficulty, useSoloSettings } from "./soloSettings";
import { useTopic } from "./topicSetting";
import { useWordsFrom, type WordMixGame } from "./wordsFrom";

/** A setting's picture in the chip icon sheet (`public/brand/arcade/chip-icons.png`). */
export type ChipIcon = "text" | "book" | "swap" | "pick" | "say" | "tag";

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
  /** Picked from a native menu, not a row of values: TOPIC's ten don't fit one row (#593). */
  menu?: true;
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

/** Avalanche run's or Dance-off's WORDS or SENTENCES; `label` names which. */
export function textSetting(
  t: ReturnType<typeof useTranslations>,
  label: string,
  value: RaceText,
  set: (text: RaceText) => void,
): GameSetting {
  return {
    label,
    icon: "text",
    ...settingRow({
      values: RACE_TEXTS,
      open: RACE_TEXTS,
      value,
      set,
      name: (v) => t(`race.texts.${v}`),
    }),
  };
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
export function useWordsFromSetting(
  game: WordMixGame,
  pack: LanguagePack,
  signedIn: boolean,
): GameSetting | null {
  const t = useTranslations();
  const wordsFrom = useWordsFrom(game, pack.meta.id, pack, signedIn);

  return (
    wordsFrom && {
      label: t("wordsFrom.label"),
      icon: "book",
      ...settingRow({
        values: WORDS_FROM,
        open: WORDS_FROM,
        value: wordsFrom.value,
        set: wordsFrom.set,
        name: (v) => t(`wordsFrom.steps.${STEP_NAMES[v]}`),
      }),
    }
  );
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

/**
 * A game's ANSWER BY (#839): every way the game has (BUILD is Dance-off's
 * only), BUILD greyed with WORDS, as it plays sentences only.
 */
export function useAnswerBySetting(
  game: AnswerGame,
  text: RaceText,
): GameSetting {
  const t = useTranslations();
  const { value, steps, set } = useAnswerBy(game, text);
  const values = answerBySteps(game, "sentences");

  return {
    label: t("readyChips.answerByLabel"),
    icon: "pick",
    ...settingRow({
      values,
      open: steps,
      value,
      set,
      name: (v) => t(`readyChips.answerBy.${v}`),
    }),
  };
}

/**
 * Dance-off's ANSWER IN (#839): the target language or the base, by the
 * pack's names for them. Greyed with SENTENCES, which are always answered in
 * the target language.
 */
export function useAnswerInSetting(
  pack: LanguagePack,
  text: RaceText,
): GameSetting {
  const t = useTranslations();
  const { value, set } = useAnswerIn(text);
  const { target, base } = pack.meta;
  const words = text === "words";

  return {
    label: t("readyChips.answerInLabel"),
    icon: "say",
    ...settingRow({
      values: ANSWER_IN,
      open: words ? ANSWER_IN : [],
      value,
      set,
      name: (v) => (v === "target" ? target : base).name.toUpperCase(),
    }),
  };
}

/**
 * A word game's TOPIC (#593): ALL, then each topic the pack offers for
 * either text, those it doesn't for this one greyed (#1004). None (null) in
 * a pack with no tags yet. With a text that has none, the row stays in
 * place, greyed at ALL.
 */
export function useTopicSetting(
  game: WordMixGame,
  pack: LanguagePack,
  text: RaceText,
): GameSetting | null {
  const t = useTranslations();
  const { offered, played, set } = useTopic(game, pack, text);
  const values = [
    "all",
    ...TOPICS.filter(
      (v) => offered.words.includes(v) || offered.sentences.includes(v),
    ),
  ] as const;
  const open = offered[text];

  if (values.length === 1) {
    return null;
  }

  return {
    label: t("topics.label"),
    icon: "tag",
    menu: true,
    ...settingRow({
      values,
      open: open.length > 0 ? ["all", ...open] : [],
      value: played ?? "all",
      set,
      name: (v) => (v === "all" ? t("topics.all") : t(`topics.names.${v}`)),
    }),
  };
}
