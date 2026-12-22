import { SETTING_KEYS } from "@fluency-arcade/core/config/game";
import { gameSettingKey } from "@fluency-arcade/core/features/arcade/arcadeGames";
import type { RaceText } from "@fluency-arcade/core/game/minigames/typing-race/raceText";
import type { AnswerBy, Difficulty } from "@fluency-arcade/core/game/types";
import type { Topic } from "@fluency-arcade/core/packs/topics";
import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  APP_ANSWER_GAMES,
  APP_ARCADE_GAMES,
  APP_SENTENCE_GAMES,
  APP_WORD_GAMES,
  type AppAnswerGame,
  type AppArcadeGame,
  type AppSentenceGame,
  type AppWordGame,
} from "@/game/minigames/mobileMinigames";

import {
  type GameSettings,
  parseSettings,
  type StoredSettings,
  type StoredStrings,
} from "./storedSettings";

/** Where the device keeps each setting; the game settings' keys are the web app's. */
const KEYS = {
  packId: "word-duel:pack",
  difficulty: SETTING_KEYS.difficulty,
  direction: SETTING_KEYS.direction,
  studyDirection: SETTING_KEYS.studyDirection,
  raceText: SETTING_KEYS.raceText,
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

/** Where a word game keeps its TOPIC: the web's key for it (#593). */
const topicKey = (game: AppWordGame) =>
  gameSettingKey(SETTING_KEYS.topic, game);

/** Where a game keeps its TOPIC under SENTENCES: the web's key for it (#1005). */
const sentenceTopicKey = (game: AppSentenceGame) =>
  gameSettingKey(SETTING_KEYS.sentenceTopic, game);

/** Where a game keeps its ANSWER BY: the web's key for it (#839). */
const answerByKey = (game: AppAnswerGame) =>
  gameSettingKey(SETTING_KEYS.answerBy, game);

type Key = keyof typeof KEYS;

/** Every key's name, read in this order. */
const NAMES = [
  "packId",
  "difficulty",
  "direction",
  "studyDirection",
  "raceText",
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
  raceText: null,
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
  topic: { wordbies: null, "typing-race": null, listening: null },
  sentenceTopic: { "typing-race": null, listening: null },
  answerBy: { numbers: null },
};

/** The remembered settings, read once as the app opens. */
export async function readSettings(): Promise<StoredSettings> {
  try {
    const [values, own, topics, sentenceTopics, answers] = await Promise.all([
      Promise.all(NAMES.map((name) => AsyncStorage.getItem(KEYS[name]))),
      Promise.all(
        APP_ARCADE_GAMES.map((game) =>
          AsyncStorage.getItem(ownDifficultyKey(game)),
        ),
      ),
      Promise.all(
        APP_WORD_GAMES.map((game) => AsyncStorage.getItem(topicKey(game))),
      ),
      Promise.all(
        APP_SENTENCE_GAMES.map((game) =>
          AsyncStorage.getItem(sentenceTopicKey(game)),
        ),
      ),
      Promise.all(
        APP_ANSWER_GAMES.map((game) => AsyncStorage.getItem(answerByKey(game))),
      ),
    ]);
    const stored = {
      ...NOTHING,
      ownDifficulty: { ...NOTHING.ownDifficulty },
      topic: { ...NOTHING.topic },
      sentenceTopic: { ...NOTHING.sentenceTopic },
      answerBy: { ...NOTHING.answerBy },
    };

    NAMES.forEach((name, i) => {
      stored[name] = values[i] ?? null;
    });
    APP_ARCADE_GAMES.forEach((game, i) => {
      stored.ownDifficulty[game] = own[i] ?? null;
    });
    APP_WORD_GAMES.forEach((game, i) => {
      stored.topic[game] = topics[i] ?? null;
    });
    APP_SENTENCE_GAMES.forEach((game, i) => {
      stored.sentenceTopic[game] = sentenceTopics[i] ?? null;
    });
    APP_ANSWER_GAMES.forEach((game, i) => {
      stored.answerBy[game] = answers[i] ?? null;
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
  await save(
    text === "sentences" && game !== "wordbies"
      ? sentenceTopicKey(game)
      : topicKey(game),
    topic,
  );
}

/** Remembers a game's ANSWER BY on the device. */
export async function saveAnswerBy(
  game: AppAnswerGame,
  value: AnswerBy,
): Promise<void> {
  await save(answerByKey(game), value);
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
