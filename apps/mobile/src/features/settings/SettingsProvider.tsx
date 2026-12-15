import type { StoryDifficulty } from "@fluency-arcade/core/features/story/storyRounds";
import type { RaceText } from "@fluency-arcade/core/game/minigames/typing-race/raceText";
import type { Difficulty, Direction } from "@fluency-arcade/core/game/types";
import { createContext, type ReactNode, use, useState } from "react";

import type { AppArcadeGame } from "@/game/minigames/mobileMinigames";

import { readSettings, saveOwnDifficulty, saveSetting } from "./deviceSettings";
import { difficultyOf, type StoredSettings } from "./storedSettings";

interface Settings extends StoredSettings {
  choosePack: (packId: string) => void;
  /** The difficulty `game` plays at: its own, else the shared one. */
  difficultyFor: (game: AppArcadeGame) => Difficulty;
  /** Sets `game`'s own difficulty, from the chip on its ready screen. */
  setGameDifficulty: (game: AppArcadeGame, difficulty: Difficulty) => void;
  setDirection: (direction: Direction) => void;
  setRaceText: (raceText: RaceText) => void;
  setListeningText: (listeningText: RaceText) => void;
  setSoundOn: (on: boolean) => void;
  setStoryDifficulty: (difficulty: StoryDifficulty) => void;
}

const SettingsContext = createContext<Settings | null>(null);

/** Read once as the app opens; the provider suspends until it has arrived. */
const stored = readSettings();

/** The player's settings for every screen, remembered on the device as they change. */
export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState(use(stored));

  /** Changes one setting on every screen, and remembers it. */
  const set = <K extends Exclude<keyof StoredSettings, "ownDifficulty">>(
    setting: K,
    value: NonNullable<StoredSettings[K]>,
  ) => {
    setSettings((s) => ({ ...s, [setting]: value }));
    void saveSetting(setting, value);
  };

  return (
    <SettingsContext
      value={{
        ...settings,
        choosePack: (packId) => set("packId", packId),
        difficultyFor: (game) => difficultyOf(settings, game),
        setGameDifficulty: (game, difficulty) => {
          setSettings((s) => ({
            ...s,
            ownDifficulty: { ...s.ownDifficulty, [game]: difficulty },
          }));
          void saveOwnDifficulty(game, difficulty);
        },
        setDirection: (direction) => set("direction", direction),
        setRaceText: (raceText) => set("raceText", raceText),
        setListeningText: (listeningText) =>
          set("listeningText", listeningText),
        setSoundOn: (on) => set("sound", on ? "on" : "off"),
        setStoryDifficulty: (difficulty) => set("storyDifficulty", difficulty),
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
