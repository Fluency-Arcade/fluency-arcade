import { LEVEL_CHECK } from "@fluency-arcade/core/config/game";
import {
  difficultyForLevel,
  wordLevelFor,
} from "@fluency-arcade/core/features/level-check/levelCheck";
import type { StoryDifficulty } from "@fluency-arcade/core/features/story/storyRounds";
import type { StudyExercise } from "@fluency-arcade/core/features/study/studyExercises";
import type { RaceText } from "@fluency-arcade/core/game/minigames/typing-race/raceText";
import type { Difficulty, Direction } from "@fluency-arcade/core/game/types";
import type { Topic } from "@fluency-arcade/core/packs/topics";
import { createContext, type ReactNode, use, useState } from "react";

import {
  APP_ARCADE_GAMES,
  type AppArcadeGame,
} from "@/game/minigames/mobileMinigames";

import {
  saveOwnDifficulty,
  saveSetting,
  saveStudyTopic,
} from "./deviceSettings";
import {
  difficultyOf,
  type GameSettings,
  type StoredSettings,
} from "./storedSettings";

interface Settings extends StoredSettings {
  choosePack: (packId: string) => void;
  /** Sets the shared difficulty, from study mode's NEW WORDS deck; a game with its own keeps it. */
  setDifficulty: (difficulty: Difficulty) => void;
  /** The difficulty `game` plays at: its own, else the shared one. */
  difficultyFor: (game: AppArcadeGame) => Difficulty;
  /** Sets `game`'s own difficulty, from the chip on its ready screen. */
  setGameDifficulty: (game: AppArcadeGame, difficulty: Difficulty) => void;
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
   * The level check's result (START PLAYING), by the level found: sets the
   * shared difficulty and the word level (#1247), and starts the game over
   * nudges. An arcade game still on the shared difficulty keeps the one it
   * plays now, so the check changes no arcade game's difficulty.
   */
  setLevelResult: (level: number) => void;
  /**
   * SKIP (null) or the end of the level check: remembers this device has had
   * it and, with a level, sets it as `setLevelResult` does.
   */
  finishLevelCheck: (level: number | null) => void;
  /** The game over nudges left, as one game over takes one. */
  setLevelNudges: (left: number) => void;
  /** Turns the daily reminder on (once permission is granted) or off. */
  setReminderOn: (on: boolean) => void;
}

const SettingsContext = createContext<Settings | null>(null);

interface ProviderProps {
  /** The device's read (`readSettings`), made by the app's frame as it mounts; the provider suspends until it has arrived. */
  stored: Promise<StoredSettings>;
  children: ReactNode;
}

/** The player's settings for every screen, remembered on the device as they change. */
export function SettingsProvider({ stored, children }: ProviderProps) {
  const [settings, setSettings] = useState(use(stored));

  /** Changes one setting on every screen, and remembers it. */
  const set = <K extends Exclude<keyof StoredSettings, GameSettings>>(
    setting: K,
    value: NonNullable<StoredSettings[K]>,
  ) => {
    setSettings((s) => ({ ...s, [setting]: value }));
    void saveSetting(setting, String(value));
  };

  const setLevelResult = (level: number) => {
    const played = settings.difficulty;
    const unset = APP_ARCADE_GAMES.filter(
      (game) => settings.ownDifficulty[game] === undefined,
    );

    setSettings((s) => ({
      ...s,
      ownDifficulty: {
        ...Object.fromEntries(unset.map((game) => [game, played])),
        ...s.ownDifficulty,
      },
    }));

    for (const game of unset) {
      void saveOwnDifficulty(game, played);
    }

    set("difficulty", difficultyForLevel(level));
    set("wordLevel", wordLevelFor(level));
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
        setLevelResult,
        finishLevelCheck: (level) => {
          if (level !== null) {
            setLevelResult(level);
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
