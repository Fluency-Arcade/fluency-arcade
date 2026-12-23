import {
  DEFAULT_DIFFICULTY,
  DEFAULT_DIRECTION,
  DIFFICULTIES,
  DIRECTIONS,
  LEVEL_CHECK,
  RACE_TEXTS,
  STORY_DIFFICULTIES,
} from "@fluency-arcade/core/config/game";
import { answerBy } from "@fluency-arcade/core/features/arcade/answerBy";
import type { StoryDifficulty } from "@fluency-arcade/core/features/story/storyRounds";
import {
  STUDY_EXERCISES,
  type StudyExercise,
} from "@fluency-arcade/core/features/study/studyExercises";
import type { RaceText } from "@fluency-arcade/core/game/minigames/typing-race/raceText";
import type {
  AnswerBy,
  Difficulty,
  Direction,
} from "@fluency-arcade/core/game/types";
import { isPackId } from "@fluency-arcade/core/packs/index";
import { type Topic, TOPICS } from "@fluency-arcade/core/packs/topics";

import {
  APP_ARCADE_GAMES,
  type AppAnswerGame,
  type AppArcadeGame,
  type AppSentenceGame,
  type AppWordGame,
  type AppWordsGame,
} from "../../game/minigames/mobileMinigames.ts";

/** What the device remembers: the language, the game settings, sound and the level check's, nothing else. */
export interface StoredSettings {
  /** The chosen language pack; null until one is chosen, which shows the language step. */
  packId: string | null;
  difficulty: Difficulty;
  /** Word Strike's direction. */
  direction: Direction;
  /** Study mode's direction, apart from the games' (#780). */
  studyDirection: Direction;
  /** Listening's text: WORDS or SENTENCES. */
  listeningText: RaceText;
  /** The sound button: whether sound effects and UI sounds play (ADR 0016). */
  sound: "on" | "off";
  /** Story mode's difficulty, the one last picked on a scene page. */
  storyDifficulty: StoryDifficulty;
  /** "done" once this device has finished or skipped the level check (#792, ADR 0032): the first screen never shows it again. */
  levelCheck: "done" | null;
  /** How many arcade game overs may still nudge the difficulty after a level check: `LEVEL_CHECK.nudgeGames` at its end, one less each. */
  levelNudges: number;
  /** Each arcade game's own difficulty, once the player has changed it on its ready screen; until then it plays `difficulty`. */
  ownDifficulty: Partial<Record<AppArcadeGame, Difficulty>>;
  /** Wordbies' and Listening's TOPIC under WORDS (#1006), ALL until changed; played only where the pack offers it (`playedTopic`). */
  topic: Record<AppWordsGame, Topic | "all">;
  /** Typing race's TOPIC, as it plays sentences only (#1218), and Listening's under SENTENCES, kept apart from its WORDS one as on the web (#1005); a theme only, never a grammar point. */
  sentenceTopic: Record<AppSentenceGame, Topic | "all">;
  /** Each game's ANSWER BY (#1038, the web's #839), TYPE until changed. */
  answerBy: Record<AppAnswerGame, AnswerBy>;
  /** The study screen's TYPE (#1094), one for every deck, Flashcards until picked. */
  studyType: StudyExercise;
  /** Whether the study screen's DIRECTION is on BOTH; off, it is `studyDirection`, the last single direction. */
  studyBoth: "one" | "both";
  /** The account page's NOTIFICATIONS: whether the daily reminder is scheduled (#521). Off until turned on, and on sign-out. */
  reminder: "on" | "off";
}

/** The settings kept for each game apart, under their own keys. */
export type GameSettings =
  "ownDifficulty" | "topic" | "sentenceTopic" | "answerBy";

/** The settings as the device keeps them: strings, or null for one never stored. */
export type StoredStrings = Record<
  Exclude<keyof StoredSettings, GameSettings>,
  string | null
> & {
  ownDifficulty: Record<AppArcadeGame, string | null>;
  answerBy: Record<AppAnswerGame, string | null>;
  topic: Record<AppWordsGame, string | null>;
  sentenceTopic: Record<AppSentenceGame, string | null>;
};

/** The difficulty a game plays at: its own once set there, else the shared one. */
export const difficultyOf = (
  settings: Pick<StoredSettings, "difficulty" | "ownDifficulty">,
  game: AppArcadeGame,
): Difficulty => settings.ownDifficulty[game] ?? settings.difficulty;

/** The nudge counts the device can hold, "0" to "5". */
const NUDGE_COUNTS = Array.from(
  { length: LEVEL_CHECK.nudgeGames + 1 },
  (_, n) => n,
);

/**
 * The settings as stored, each value checked: a pack that is unknown asks
 * for the language again, and any other unknown
 * value is a first launch's (Normal, base → target, study mode's target →
 * base, WORDS, sound on, Easy,
 * no level check had and no nudges left, ALL, TYPE, Flashcards on one
 * direction, no daily reminder).
 * `null` is a value never stored.
 */
export function parseSettings(stored: StoredStrings): StoredSettings {
  const ownDifficulty: StoredSettings["ownDifficulty"] = {};

  for (const game of APP_ARCADE_GAMES) {
    const own = DIFFICULTIES.find((d) => d === stored.ownDifficulty[game]);

    if (own != null) {
      ownDifficulty[game] = own;
    }
  }

  return {
    packId: isPackId(stored.packId) ? stored.packId : null,
    difficulty:
      DIFFICULTIES.find((d) => d === stored.difficulty) ?? DEFAULT_DIFFICULTY,
    direction:
      DIRECTIONS.find((d) => d === stored.direction) ?? DEFAULT_DIRECTION,
    // The web's first visit: target → base, the target word on the front.
    studyDirection:
      DIRECTIONS.find((d) => d === stored.studyDirection) ?? "toBase",
    listeningText:
      RACE_TEXTS.find((text) => text === stored.listeningText) ?? "words",
    // On unless the player turned it off.
    sound: stored.sound === "off" ? "off" : "on",
    storyDifficulty:
      STORY_DIFFICULTIES.find((d) => d === stored.storyDifficulty) ?? "easy",
    levelCheck: stored.levelCheck === "done" ? "done" : null,
    levelNudges:
      NUDGE_COUNTS.find((n) => String(n) === stored.levelNudges) ?? 0,
    ownDifficulty,
    topic: {
      wordbies: topicOf(stored.topic.wordbies),
      listening: topicOf(stored.topic.listening),
    },
    sentenceTopic: {
      "typing-race": topicOf(stored.sentenceTopic["typing-race"]),
      listening: topicOf(stored.sentenceTopic.listening),
    },
    // Through core's rule, as the web reads it: a way the game doesn't offer is TYPE.
    answerBy: {
      numbers: answerBy("numbers", "words", stored.answerBy.numbers),
    },
    studyType:
      STUDY_EXERCISES.find((e) => e === stored.studyType) ?? "flashcards",
    studyBoth: stored.studyBoth === "both" ? "both" : "one",
    reminder: stored.reminder === "on" ? "on" : "off",
  };
}

/** A game's stored TOPIC, or ALL for one that isn't a topic. */
const topicOf = (stored: string | null): Topic | "all" =>
  TOPICS.find((topic) => topic === stored) ?? "all";

/**
 * The TOPIC a word game has stored for this text: under SENTENCES its own
 * SENTENCES one (#1005), else its WORDS one. Wordbies plays only words,
 * Avalanche run only sentences (#1218).
 */
export const storedTopic = (
  settings: Pick<StoredSettings, "topic" | "sentenceTopic">,
  game: AppWordGame,
  text: RaceText,
): Topic | "all" => {
  const kept = topicGameOf(game, text);

  return kept.text === "words"
    ? settings.topic[kept.game]
    : settings.sentenceTopic[kept.game];
};

/** Which game's TOPIC for which text a word game reads and sets with this text. */
export const topicGameOf = (
  game: AppWordGame,
  text: RaceText,
):
  | { text: "words"; game: AppWordsGame }
  | { text: "sentences"; game: AppSentenceGame } => {
  if (game === "wordbies") {
    return { text: "words", game };
  }

  return game === "typing-race" || text === "sentences"
    ? { text: "sentences", game }
    : { text: "words", game };
};
