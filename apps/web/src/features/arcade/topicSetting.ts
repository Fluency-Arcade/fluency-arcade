import { SETTING_KEYS } from "@fluency-arcade/core/config/game";
import { gameSettingKey } from "@fluency-arcade/core/features/arcade/arcadeGames";
import { topicChoice } from "@fluency-arcade/core/features/arcade/topicChoice";
import { offeredTopics } from "@fluency-arcade/core/game/minigames/shared/topicWords";
import type { RaceText } from "@fluency-arcade/core/game/minigames/typing-race/raceText";
import { TOPICS } from "@fluency-arcade/core/packs/topics";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";

import { storedSetting } from "@/lib/storedSetting";

import type { WordMixGame } from "./wordsFrom";

/** TOPIC as stored: a topic id, or `all`. Anything else (a grammar point saved by #1005) reads as ALL (#1099). */
const STORED = ["all", ...TOPICS];

const stored = (key: string, game: WordMixGame) =>
  storedSetting(gameSettingKey(key, game), STORED, "all");

/** Each word game's TOPIC with WORDS (#593), remembered in this browser (ADR 0011); ALL on a first visit. The word games are the ones that draw a word mix. */
const TOPIC_SETTINGS = {
  wordbies: stored(SETTING_KEYS.topic, "wordbies"),
  "typing-race": stored(SETTING_KEYS.topic, "typing-race"),
  listening: stored(SETTING_KEYS.topic, "listening"),
} satisfies Record<WordMixGame, unknown>;

/** Avalanche run's and Dance-off's TOPIC with SENTENCES (#1005), kept apart from their WORDS one. */
const SENTENCE_SETTINGS = {
  "typing-race": stored(SETTING_KEYS.sentenceTopic, "typing-race"),
  listening: stored(SETTING_KEYS.sentenceTopic, "listening"),
} satisfies Record<Exclude<WordMixGame, "wordbies">, unknown>;

/**
 * A word game's TOPIC with this text: the topics the pack offers for each
 * text (#1004), and what the text's own remembered choice shows and plays
 * (`topicChoice`).
 * Each text keeps its own, so switching back finds it again.
 */
export function useTopic(
  game: WordMixGame,
  pack: LanguagePack,
  text: RaceText,
) {
  const sentences = text === "sentences" && game !== "wordbies";
  const setting = sentences ? SENTENCE_SETTINGS[game] : TOPIC_SETTINGS[game];
  const choice = topicChoice(pack, text, setting.useValue());

  return {
    offered: {
      words: offeredTopics(pack, "words"),
      sentences: offeredTopics(pack, "sentences"),
    },
    ...choice,
    set: setting.set,
  };
}
