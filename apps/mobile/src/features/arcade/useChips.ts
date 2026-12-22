import {
  DIFFICULTIES,
  DIRECTIONS,
  RACE_TEXTS,
} from "@fluency-arcade/core/config/game";
import { answerBySteps } from "@fluency-arcade/core/features/arcade/answerBy";
import { nextStep } from "@fluency-arcade/core/features/arcade/arcadeGames";
import {
  type SettingRow,
  settingRow,
} from "@fluency-arcade/core/features/arcade/settingRow";
import { topicChoice } from "@fluency-arcade/core/features/arcade/topicChoice";
import { offeredTopics } from "@fluency-arcade/core/game/minigames/shared/topicWords";
import type { RaceText } from "@fluency-arcade/core/game/minigames/typing-race/raceText";
import { type Topic, TOPICS } from "@fluency-arcade/core/packs/topics";
import type { LanguagePack, PackShell } from "@fluency-arcade/core/packs/types";
import { useTranslations } from "use-intl";

import { useSettings } from "@/features/settings/SettingsProvider";
import { storedTopic } from "@/features/settings/storedSettings";
import type {
  AppAnswerGame,
  AppArcadeGame,
  AppWordGame,
} from "@/game/minigames/mobileMinigames";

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
 * Typing race's or Listening's WORDS or SENTENCES; `label` names which.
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

/** A game's ANSWER BY (#1038, the web's #839): TYPE or PICK, each one the game offers. */
export function useAnswerBySetting(game: AppAnswerGame): GameSetting {
  const t = useTranslations();
  const { answerBy, setAnswerBy } = useSettings();
  const steps = answerBySteps(game, "words");

  return {
    label: t("readyChips.answerByLabel"),
    icon: "pick",
    ...settingRow({
      values: steps,
      open: steps,
      value: answerBy[game],
      set: (value) => setAnswerBy(game, value),
      name: (v) => t(`readyChips.answerBy.${v}`),
    }),
  };
}

/** The topic a word game plays with this text: the TOPIC stored for that text where the pack offers it for the text, else undefined (ALL). Themes only: the app's TOPIC has no grammar points. */
export function usePlayedTopic(
  game: AppWordGame,
  pack: LanguagePack,
  text: RaceText,
): Topic | undefined {
  const settings = useSettings();

  return topicChoice(pack, text, storedTopic(settings, game, text)).topic;
}

/**
 * A word game's TOPIC (#1006, the web's #593 and #1004): ALL, then each
 * topic the pack offers, two to a row, those not offered for this text
 * greyed. None (null) in a pack with no topics. With a text that has none,
 * the row keeps its cells, all greyed, at ALL.
 */
export function useTopicSetting(
  game: AppWordGame,
  pack: LanguagePack,
  text: RaceText,
): GameSetting | null {
  const t = useTranslations();
  const { setTopic } = useSettings();
  const played = usePlayedTopic(game, pack, text);
  const offered = {
    words: offeredTopics(pack, "words"),
    sentences: offeredTopics(pack, "sentences"),
  };
  // Every topic offered for either text, so the grid keeps its cells as the text changes.
  const values = [
    "all",
    ...TOPICS.filter(
      (topic) =>
        offered.words.includes(topic) || offered.sentences.includes(topic),
    ),
  ] as const;

  if (offered.words.length === 0 && offered.sentences.length === 0) {
    return null;
  }

  return {
    label: t("topics.label"),
    icon: "text",
    cols: 2,
    ...settingRow({
      values,
      open: offered[text].length > 0 ? ["all", ...offered[text]] : [],
      value: played ?? "all",
      set: (topic) => setTopic(game, text, topic),
      name: (v) => (v === "all" ? t("topics.all") : t(`topics.names.${v}`)),
    }),
  };
}
