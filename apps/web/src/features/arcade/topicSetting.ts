import { SETTING_KEYS } from "@fluency-arcade/core/config/game";
import {
  type ArcadeGame,
  gameSettingKey,
} from "@fluency-arcade/core/features/arcade/arcadeGames";
import { topicChoice } from "@fluency-arcade/core/features/arcade/topicChoice";
import { offeredTopics } from "@fluency-arcade/core/game/minigames/shared/topicWords";
import type { RaceText } from "@fluency-arcade/core/game/minigames/typing-race/raceText";
import { TOPICS } from "@fluency-arcade/core/packs/topics";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";

import { storedSetting } from "@/lib/storedSetting";

/** TOPIC as stored: a topic id, or `all`. Anything else (a grammar point saved by #1005) reads as ALL (#1099). */
const STORED = ["all", ...TOPICS];

/** The games with a TOPIC: Wordbies, Avalanche run and Dance-off. */
export type TopicGame = Extract<
  ArcadeGame,
  "wordbies" | "typing-race" | "listening"
>;

const stored = (key: string, game: TopicGame) =>
  storedSetting(gameSettingKey(key, game), STORED, "all");

/**
 * Each game's TOPIC, remembered in this browser (ADR 0011), ALL on a first
 * visit: Wordbies' with WORDS (#593), Avalanche run's with SENTENCES, which
 * it plays only (#1218), and Dance-off's for each text (#1005).
 */
const SETTINGS = {
  wordbies: stored(SETTING_KEYS.topic, "wordbies"),
  "typing-race": stored(SETTING_KEYS.sentenceTopic, "typing-race"),
  listening: stored(SETTING_KEYS.topic, "listening"),
  danceSentences: stored(SETTING_KEYS.sentenceTopic, "listening"),
};

/**
 * A game's TOPIC with this text: the topics the pack offers for each
 * text (#1004), and what the text's own remembered choice shows and plays
 * (`topicChoice`).
 * Each text keeps its own, so switching back finds it again.
 */
export function useTopic(game: TopicGame, pack: LanguagePack, text: RaceText) {
  const setting =
    game === "listening" && text === "sentences"
      ? SETTINGS.danceSentences
      : SETTINGS[game];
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
