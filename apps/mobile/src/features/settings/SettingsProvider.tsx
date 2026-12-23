import { LEVEL_CHECK } from "@fluency-arcade/core/config/game";
import type { StoryDifficulty } from "@fluency-arcade/core/features/story/storyRounds";
import type { StudyExercise } from "@fluency-arcade/core/features/study/studyExercises";
import type { RaceText } from "@fluency-arcade/core/game/minigames/typing-race/raceText";
import type { Difficulty, Direction } from "@fluency-arcade/core/game/types";
import type { Topic } from "@fluency-arcade/core/packs/topics";
import { createContext, type ReactNode, use, useState } from "react";

import type {
  AppArcadeGame,
  AppWordGame,
} from "@/game/minigames/mobileMinigames";

import {
  clearOwnDifficulties,
  readSettings,
  saveOwnDifficulty,
  saveSetting,
  saveStudyTopic,
  saveTopic,
} from "./deviceSettings";
import {
  difficultyOf,
  type GameSettings,
  type StoredSettings,
  topicGameOf,
} from "./storedSettings";

interface Settings extends StoredSettings {
  choosePack: (packId: string) => void;
  /** Sets the shared difficulty, from study mode's NEW WORDS deck; a game with its own keeps it. */
  setDifficulty: (difficulty: Difficulty) => void;
  /** The difficulty `game` plays at: its own, else the shared one. */
  difficultyFor: (game: AppArcadeGame) => Difficulty;
  /** Sets `game`'s own difficulty, from the chip on its ready screen. */
  setGameDifficulty: (game: AppArcadeGame, difficulty: Difficulty) => void;
  /** Sets a word game's TOPIC for this text, from its SETTINGS pop-up: under SENTENCES its own (#1005). */
  setTopic: (game: AppWordGame, text: RaceText, topic: Topic | "all") => void;
  setDirection: (direction: Direction) => void;
  setStudyDirection: (direction: Direction) => void;
  /** Sets the study screen's TYPE, and whether DIRECTION is on BOTH. */
  setStudyType: (type: StudyExercise) => void;
  setStudyBoth: (both: "one" | "both") => void;
  /** Sets the study screen's TOPIC in a pack (#1245). */
  setStudyTopic: (packId: string, topic: Topic | "all") => void;
  setListeningText: (listeningText: RaceText) => void;
  setSoundOn: (on: boolean) => void;
  setStoryDifficulty: (difficulty: StoryDifficulty) => void;
  /**
   * The level check's result (START PLAYING): sets every game's difficulty
   * to it and starts the game over nudges.
   */
  setLevelDifficulty: (difficulty: Difficulty) => void;
  /**
   * SKIP (null) or the end of the level check: remembers this device has had
   * it and, with a result, sets the difficulty as `setLevelDifficulty` does.
   */
  finishLevelCheck: (difficulty: Difficulty | null) => void;
  /** The game over nudges left, as one game over takes one. */
  setLevelNudges: (left: number) => void;
  /** Turns the daily reminder on (once permission is granted) or off. */
  setReminderOn: (on: boolean) => void;
}

const SettingsContext = createContext<Settings | null>(null);

/** Read once as the app opens; the provider suspends until it has arrived. */
const stored = readSettings();

/** The player's settings for every screen, remembered on the device as they change. */
export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState(use(stored));

  /** Changes one setting on every screen, and remembers it. */
  const set = <K extends Exclude<keyof StoredSettings, GameSettings>>(
    setting: K,
    value: NonNullable<StoredSettings[K]>,
  ) => {
    setSettings((s) => ({ ...s, [setting]: value }));
    void saveSetting(setting, String(value));
  };

  const setLevelDifficulty = (difficulty: Difficulty) => {
    set("difficulty", difficulty);
    setSettings((s) => ({ ...s, ownDifficulty: {} }));
    void clearOwnDifficulties();
    set("levelNudges", LEVEL_CHECK.nudgeGames);
  };

  return (
    <SettingsContext
      value={{
        ...settings,
        choosePack: (packId) => set("packId", packId),
        setDifficulty: (difficulty) => set("difficulty", difficulty),
        difficultyFor: (game) => difficultyOf(settings, game),
        setGameDifficulty: (game, difficulty) => {
          setSettings((s) => ({
            ...s,
            ownDifficulty: { ...s.ownDifficulty, [game]: difficulty },
          }));
          void saveOwnDifficulty(game, difficulty);
        },
        setTopic: (game, text, topic) => {
          const kept = topicGameOf(game, text);

          setSettings((s) =>
            kept.text === "sentences"
              ? {
                  ...s,
                  sentenceTopic: { ...s.sentenceTopic, [kept.game]: topic },
                }
              : { ...s, topic: { ...s.topic, [kept.game]: topic } },
          );
          void saveTopic(game, text, topic);
        },
        setDirection: (direction) => set("direction", direction),
        setStudyDirection: (direction) => set("studyDirection", direction),
        setStudyType: (type) => set("studyType", type),
        setStudyBoth: (both) => set("studyBoth", both),
        setStudyTopic: (packId, topic) => {
          setSettings((s) => ({
            ...s,
            studyTopic: {
              ...s.studyTopic,
              [packId]: topic === "all" ? undefined : topic,
            },
          }));
          void saveStudyTopic(packId, topic);
        },
        setListeningText: (listeningText) =>
          set("listeningText", listeningText),
        setSoundOn: (on) => set("sound", on ? "on" : "off"),
        setStoryDifficulty: (difficulty) => set("storyDifficulty", difficulty),
        setLevelDifficulty,
        finishLevelCheck: (difficulty) => {
          if (difficulty) {
            setLevelDifficulty(difficulty);
          }

          set("levelCheck", "done");
        },
        setLevelNudges: (left) => set("levelNudges", left),
        setReminderOn: (on) => set("reminder", on ? "on" : "off"),
      }}
    >
      {children}
    </SettingsContext>
  );
}

export function useSettings(): Settings {
  const settings = use(SettingsContext);

  if (!settings) {
    throw new Error("useSettings needs a SettingsProvider above it");
  }

  return settings;
}
