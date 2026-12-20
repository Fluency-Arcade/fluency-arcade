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
import { topicPick } from "@fluency-arcade/core/features/arcade/topicPick";
import type { RaceText } from "@fluency-arcade/core/game/minigames/typing-race/raceText";
import type { WordsFrom } from "@fluency-arcade/core/game/types";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { useTranslations } from "next-intl";

import { type AnswerGame, useAnswerBy, useAnswerIn } from "./answerSettings";
import { useGameDifficulty, useSoloSettings } from "./soloSettings";
import { type useGrammar, useTopic } from "./topicSetting";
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
  /** A menu's options in named groups, by id (TOPIC's topics and grammar points under SENTENCES, #1005); options in none come first. */
  groups?: readonly { label: string; ids: readonly string[] }[];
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
 * A word game's TOPIC (#593): ALL, then each topic the pack offers for this
 * text (#1004), and with SENTENCES each grammar point of `grammar`'s
 * (#1005), the two kinds in their own groups of the menu. None (null) in a
 * pack with nothing to offer. With a text that has none, the row stays in
 * place, greyed at ALL. Under SENTENCES a chosen grammar point plays over
 * the topic; each is written only by its own picks (`topicPick`).
 */
export function useTopicSetting(
  game: WordMixGame,
  pack: LanguagePack,
  text: RaceText,
  grammar?: ReturnType<typeof useGrammar>,
): GameSetting | null {
  const t = useTranslations();
  const { offered, played, set } = useTopic(game, pack, text);
  /** The grammar points apply under SENTENCES only. */
  const points = text === "sentences" ? grammar : undefined;
  const topics = offered[text];
  const offeredPoints = points?.offered ?? [];
  const names = new Map<string, string>([
    ["all", t("topics.all")],
    ...topics.map((v) => [v, t(`topics.names.${v}`)] as const),
    ...offeredPoints.map(
      (p) => [p.id, `${p.target} ${p.base.toUpperCase()}`] as const,
    ),
  ]);
  const values = [...names.keys()];
  const groups = [
    { label: t("topics.groups.topics"), ids: topics },
    { label: t("topics.groups.grammar"), ids: offeredPoints.map((p) => p.id) },
  ].filter((g) => g.ids.length > 0);
  const pick = (id: string) => {
    const write = topicPick(id, topics, points?.played !== undefined);

    if (write.topic) {
      set(write.topic);
    }

    if (write.grammar) {
      points?.set(write.grammar);
    }
  };

  if (
    offered.words.length === 0 &&
    offered.sentences.length === 0 &&
    !grammar?.offered.length
  ) {
    return null;
  }

  return {
    label: t("topics.label"),
    icon: "tag",
    menu: true,
    ...(offeredPoints.length > 0 ? { groups } : {}),
    ...settingRow({
      values,
      open: values.length > 1 ? values : [],
      value: points?.played ?? played ?? "all",
      set: pick,
      name: (v) => names.get(v) ?? v,
    }),
  };
}
