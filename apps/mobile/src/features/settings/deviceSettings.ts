import { SETTING_KEYS } from "@fluency-arcade/core/config/game";
import { gameSettingKey } from "@fluency-arcade/core/features/arcade/arcadeGames";
import { studyTopicKey } from "@fluency-arcade/core/features/study/studyBoard";
import type { RaceText } from "@fluency-arcade/core/game/minigames/typing-race/raceText";
import type { Difficulty } from "@fluency-arcade/core/game/types";
import { listPacks } from "@fluency-arcade/core/packs/index";
import type { Topic } from "@fluency-arcade/core/packs/topics";
import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  APP_ARCADE_GAMES,
  APP_SENTENCE_GAMES,
  APP_WORDS_GAMES,
  type AppArcadeGame,
  type AppSentenceGame,
  type AppWordGame,
  type AppWordsGame,
} from "@/game/minigames/mobileMinigames";

import {
  type GameSettings,
  parseSettings,
  type StoredSettings,
  type StoredStrings,
  topicGameOf,
} from "./storedSettings";

/** Where the device keeps each setting; the game settings' keys are the web app's. */
const KEYS = {
  packId: "word-duel:pack",
  difficulty: SETTING_KEYS.difficulty,
  direction: SETTING_KEYS.direction,
  studyDirection: SETTING_KEYS.studyDirection,
  listeningText: SETTING_KEYS.listeningText,
  sound: SETTING_KEYS.sound,
  storyDifficulty: SETTING_KEYS.storyDifficulty,
  // The web keeps this in its `wd-level-check` cookie (ADR 0032).
  levelCheck: "word-duel:level-check",
  levelNudges: SETTING_KEYS.levelNudges,
  studyType: SETTING_KEYS.studyType,
  studyBoth: SETTING_KEYS.studyBoth,
  // The app's own: the web has no reminder.
  reminder: "word-duel:reminder",
} as const satisfies Record<
  Exclude<keyof StoredSettings, GameSettings>,
  string
>;

/** Where a game keeps its own difficulty: the web's key for it (#823). */
const ownDifficultyKey = (game: AppArcadeGame) =>
  gameSettingKey(SETTING_KEYS.difficulty, game);

/** Where a game keeps its TOPIC under WORDS: the web's key for it (#593). */
const topicKey = (game: AppWordsGame) =>
  gameSettingKey(SETTING_KEYS.topic, game);

/** Where a game keeps its TOPIC under SENTENCES: the web's key for it (#1005). */
const sentenceTopicKey = (game: AppSentenceGame) =>
  gameSettingKey(SETTING_KEYS.sentenceTopic, game);

type Key = keyof typeof KEYS;

/** Every key's name, read in this order. */
const NAMES = [
  "packId",
  "difficulty",
  "direction",
  "studyDirection",
  "listeningText",
  "sound",
  "storyDifficulty",
  "levelCheck",
  "levelNudges",
  "studyType",
  "studyBoth",
  "reminder",
] as const satisfies readonly Key[];

/** Nothing stored: a first launch. */
const NOTHING: StoredStrings = {
  packId: null,
  difficulty: null,
  direction: null,
  studyDirection: null,
  listeningText: null,
  sound: null,
  storyDifficulty: null,
  levelCheck: null,
  levelNudges: null,
  studyType: null,
  studyBoth: null,
  reminder: null,
  ownDifficulty: {
    wordbies: null,
    "typing-race": null,
    listening: null,
    numbers: null,
  },
  topic: { wordbies: null, listening: null },
  sentenceTopic: { "typing-race": null, listening: null },
  studyTopic: {},
};

/** Every pack's id, whose study TOPIC is read as the app opens. */
const PACK_IDS = listPacks().map((p) => p.id);

/** The remembered settings, read once as the app opens. */
export async function readSettings(): Promise<StoredSettings> {
  try {
    const [values, own, topics, sentenceTopics, studyTopics] =
      await Promise.all([
        Promise.all(NAMES.map((name) => AsyncStorage.getItem(KEYS[name]))),
        Promise.all(
          APP_ARCADE_GAMES.map((game) =>
            AsyncStorage.getItem(ownDifficultyKey(game)),
          ),
        ),
        Promise.all(
          APP_WORDS_GAMES.map((game) => AsyncStorage.getItem(topicKey(game))),
        ),
        Promise.all(
          APP_SENTENCE_GAMES.map((game) =>
            AsyncStorage.getItem(sentenceTopicKey(game)),
          ),
        ),
        Promise.all(
          PACK_IDS.map((id) => AsyncStorage.getItem(studyTopicKey(id))),
        ),
      ]);
    const stored = {
      ...NOTHING,
      ownDifficulty: { ...NOTHING.ownDifficulty },
      topic: { ...NOTHING.topic },
      sentenceTopic: { ...NOTHING.sentenceTopic },
      studyTopic: { ...NOTHING.studyTopic },
    };

    NAMES.forEach((name, i) => {
      stored[name] = values[i] ?? null;
    });
    APP_ARCADE_GAMES.forEach((game, i) => {
      stored.ownDifficulty[game] = own[i] ?? null;
    });
    APP_WORDS_GAMES.forEach((game, i) => {
      stored.topic[game] = topics[i] ?? null;
    });
    APP_SENTENCE_GAMES.forEach((game, i) => {
      stored.sentenceTopic[game] = sentenceTopics[i] ?? null;
    });
    PACK_IDS.forEach((id, i) => {
      stored.studyTopic[id] = studyTopics[i] ?? null;
    });

    return parseSettings(stored);
  } catch {
    // Storage can't be read: the app opens as on a first launch.
    return parseSettings(NOTHING);
  }
}

/** Remembers one setting on the device. */
export async function saveSetting(setting: Key, value: string): Promise<void> {
  await save(KEYS[setting], value);
}

/** Remembers a game's own difficulty on the device. */
export async function saveOwnDifficulty(
  game: AppArcadeGame,
  difficulty: Difficulty,
): Promise<void> {
  await save(ownDifficultyKey(game), difficulty);
}

/** Remembers a word game's TOPIC for this text on the device: under SENTENCES its own (#1005). */
export async function saveTopic(
  game: AppWordGame,
  text: RaceText,
  topic: Topic | "all",
): Promise<void> {
  const kept = topicGameOf(game, text);

  await save(
    kept.text === "words" ? topicKey(kept.game) : sentenceTopicKey(kept.game),
    topic,
  );
}

/** Remembers a pack's study TOPIC on the device (#1245). */
export async function saveStudyTopic(
  packId: string,
  topic: Topic | "all",
): Promise<void> {
  await save(studyTopicKey(packId), topic);
}

/** Forgets every game's own difficulty, so each plays the shared one (the level check's result). */
export async function clearOwnDifficulties(): Promise<void> {
  try {
    await AsyncStorage.multiRemove(APP_ARCADE_GAMES.map(ownDifficultyKey));
  } catch {
    // Storage is blocked: the games play the shared difficulty until the app closes.
  }
}

async function save(key: string, value: string) {
  try {
    await AsyncStorage.setItem(key, value);
  } catch {
    // Storage is full or blocked: the setting lasts until the app closes.
  }
}
