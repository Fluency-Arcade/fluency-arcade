import { SETTING_KEYS } from "@fluency-arcade/core/config/game";
import { gameSettingKey } from "@fluency-arcade/core/features/arcade/arcadeGames";
import {
  offeredGrammar,
  playedGrammar,
} from "@fluency-arcade/core/game/minigames/shared/grammarGaps";
import {
  offeredTopics,
  playedTopic,
} from "@fluency-arcade/core/game/minigames/shared/topicWords";
import type { RaceText } from "@fluency-arcade/core/game/minigames/typing-race/raceText";
import { TOPICS } from "@fluency-arcade/core/packs/topics";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";

import { storedSetting } from "@/lib/storedSetting";

import type { WordMixGame } from "./wordsFrom";

/** TOPIC as stored: a topic id, or `all`. */
const STORED = ["all", ...TOPICS];

const topicSetting = (game: WordMixGame) =>
  storedSetting(gameSettingKey(SETTING_KEYS.topic, game), STORED, "all");

/** Each word game's TOPIC (#593), remembered in this browser (ADR 0011); ALL on a first visit. The word games are the ones that draw a word mix. */
const TOPIC_SETTINGS = {
  wordbies: topicSetting("wordbies"),
  "typing-race": topicSetting("typing-race"),
  listening: topicSetting("listening"),
} satisfies Record<WordMixGame, unknown>;

/**
 * A word game's TOPIC with this text: the topics the pack offers for each
 * text (#1004) and the one the game plays, the remembered one where the
 * pack offers it for this text, else undefined (ALL). The remembered one is
 * kept either way, so switching back finds it again.
 */
export function useTopic(
  game: WordMixGame,
  pack: LanguagePack,
  text: RaceText,
) {
  const setting = TOPIC_SETTINGS[game];
  const stored = setting.useValue();

  return {
    offered: {
      words: offeredTopics(pack, "words"),
      sentences: offeredTopics(pack, "sentences"),
    },
    played: playedTopic(pack, stored, text),
    set: setting.set,
  };
}

/** The games with SENTENCES, which offer grammar points there too (#1005). */
export type SentenceGame = Exclude<WordMixGame, "wordbies">;

/** A stored grammar point: `all`, or any grammar item's id; which ones a pack offers is checked when played. */
const anyId = (raw: string): raw is string => raw !== "";

const grammarSetting = (game: SentenceGame) =>
  storedSetting(gameSettingKey(SETTING_KEYS.grammar, game), anyId, "all");

/** Each game's grammar point under SENTENCES, remembered in this browser apart from its TOPIC; ALL on a first visit. */
const GRAMMAR_SETTINGS = {
  "typing-race": grammarSetting("typing-race"),
  listening: grammarSetting("listening"),
} satisfies Record<SentenceGame, unknown>;

/**
 * A game's grammar point under SENTENCES (#1005): the points the pack
 * offers and the one it plays, the remembered one where the pack offers
 * it, else undefined (ALL, or the TOPIC's sentences). Kept either way.
 */
export function useGrammar(game: SentenceGame, pack: LanguagePack) {
  const setting = GRAMMAR_SETTINGS[game];
  const stored = setting.useValue();

  return {
    offered: offeredGrammar(pack),
    played: playedGrammar(pack, stored),
    set: setting.set,
  };
}
