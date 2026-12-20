import {
  DEFAULT_DIFFICULTY,
  DEFAULT_DIRECTION,
  DIFFICULTIES,
  DIRECTIONS,
  LEVEL_CHECK,
  RACE_TEXTS,
  STORY_DIFFICULTIES,
} from "@fluency-arcade/core/config/game";
import type { StoryDifficulty } from "@fluency-arcade/core/features/story/storyRounds";
import type { StudySet } from "@fluency-arcade/core/features/study/studySets";
import type { RaceText } from "@fluency-arcade/core/game/minigames/typing-race/raceText";
import type { Difficulty, Direction } from "@fluency-arcade/core/game/types";
import { coursesFor } from "@fluency-arcade/core/packs/index";
import { type Topic, TOPICS } from "@fluency-arcade/core/packs/topics";

import {
  APP_ARCADE_GAMES,
  type AppArcadeGame,
  type AppSentenceGame,
  type AppWordGame,
} from "../../game/minigames/mobileMinigames.ts";
import { APP_EXERCISES, type AppExercise } from "../study/studyDrill.ts";

/** What the device remembers: the language, the game settings, sound and the level check's, nothing else. */
export interface StoredSettings {
  /** The chosen language pack; null until one is chosen, which shows the language step. */
  packId: string | null;
  difficulty: Difficulty;
  /** Word Strike's direction. */
  direction: Direction;
  /** Study mode's direction, apart from the games' (#780). */
  studyDirection: Direction;
  /** Typing race's text: WORDS or SENTENCES. */
  raceText: RaceText;
  /** Listening's text: WORDS or SENTENCES, apart from Typing race's. */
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
  /** Each word game's TOPIC (#1006), ALL until changed; played only where the pack offers it (`playedTopic`). */
  topic: Record<AppWordGame, Topic | "all">;
  /** Typing race's and Listening's TOPIC under SENTENCES, kept apart from their WORDS one as on the web (#1005); a theme only, never a grammar point. */
  sentenceTopic: Record<AppSentenceGame, Topic | "all">;
  /** Each study deck's exercise (#883), Flashcards until picked in its list. SCENE keeps one for every scene. */
  studyExercise: Record<StudySet, AppExercise>;
}

/** The settings as the device keeps them: strings, or null for one never stored. */
export type StoredStrings = Record<
  Exclude<
    keyof StoredSettings,
    "ownDifficulty" | "topic" | "sentenceTopic" | "studyExercise"
  >,
  string | null
> & {
  ownDifficulty: Record<AppArcadeGame, string | null>;
  topic: Record<AppWordGame, string | null>;
  sentenceTopic: Record<AppSentenceGame, string | null>;
  studyExercise: Record<StudySet, string | null>;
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
 * The settings as stored, each value checked: a pack that is unknown or can
 * no longer be chosen asks for the language again, and any other unknown
 * value is a first launch's (Normal, base → target, study mode's target →
 * base, WORDS, sound on, Easy,
 * no level check had and no nudges left, ALL, Flashcards).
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
    // The app is in English until #1060: only the courses learned from it.
    packId:
      coursesFor("en").find((pack) => pack.id === stored.packId)?.id ?? null,
    difficulty:
      DIFFICULTIES.find((d) => d === stored.difficulty) ?? DEFAULT_DIFFICULTY,
    direction:
      DIRECTIONS.find((d) => d === stored.direction) ?? DEFAULT_DIRECTION,
    // The web's first visit: target → base, the target word on the front.
    studyDirection:
      DIRECTIONS.find((d) => d === stored.studyDirection) ?? "toBase",
    raceText: RACE_TEXTS.find((text) => text === stored.raceText) ?? "words",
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
      "typing-race": topicOf(stored.topic["typing-race"]),
      listening: topicOf(stored.topic.listening),
    },
    sentenceTopic: {
      "typing-race": topicOf(stored.sentenceTopic["typing-race"]),
      listening: topicOf(stored.sentenceTopic.listening),
    },
    studyExercise: {
      due: exerciseOf(stored.studyExercise.due),
      new: exerciseOf(stored.studyExercise.new),
      trouble: exerciseOf(stored.studyExercise.trouble),
      learning: exerciseOf(stored.studyExercise.learning),
      justMet: exerciseOf(stored.studyExercise.justMet),
      solid: exerciseOf(stored.studyExercise.solid),
      scene: exerciseOf(stored.studyExercise.scene),
      missed: exerciseOf(stored.studyExercise.missed),
    },
  };
}

/** A deck's stored exercise, or Flashcards for one the app doesn't have. */
const exerciseOf = (stored: string | null): AppExercise =>
  APP_EXERCISES.find((e) => e === stored) ?? "flashcards";

/** A game's stored TOPIC, or ALL for one that isn't a topic. */
const topicOf = (stored: string | null): Topic | "all" =>
  TOPICS.find((topic) => topic === stored) ?? "all";

/** The TOPIC a word game has stored for this text: under SENTENCES its own SENTENCES one (#1005), else its WORDS one. Wordbies plays only words. */
export const storedTopic = (
  settings: Pick<StoredSettings, "topic" | "sentenceTopic">,
  game: AppWordGame,
  text: RaceText,
): Topic | "all" =>
  text === "sentences" && game !== "wordbies"
    ? settings.sentenceTopic[game]
    : settings.topic[game];
