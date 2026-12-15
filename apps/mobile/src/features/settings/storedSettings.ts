import {
  DEFAULT_DIFFICULTY,
  DEFAULT_DIRECTION,
  DIFFICULTIES,
  DIRECTIONS,
  RACE_TEXTS,
  STORY_DIFFICULTIES,
} from "@fluency-arcade/core/config/game";
import type { StoryDifficulty } from "@fluency-arcade/core/features/story/storyRounds";
import type { RaceText } from "@fluency-arcade/core/game/minigames/typing-race/raceText";
import type { Difficulty, Direction } from "@fluency-arcade/core/game/types";
import { listPacks } from "@fluency-arcade/core/packs/index";

import {
  APP_ARCADE_GAMES,
  type AppArcadeGame,
} from "../../game/minigames/mobileMinigames.ts";

/** What the device remembers: the language, the game settings and sound, nothing else. */
export interface StoredSettings {
  /** The chosen language pack; null until one is chosen, which shows the language step. */
  packId: string | null;
  difficulty: Difficulty;
  /** Word Strike's direction. */
  direction: Direction;
  /** Typing race's text: WORDS or SENTENCES. */
  raceText: RaceText;
  /** Listening's text: WORDS or SENTENCES, apart from Typing race's. */
  listeningText: RaceText;
  /** The sound button: whether sound effects and UI sounds play (ADR 0016). */
  sound: "on" | "off";
  /** Story mode's difficulty, the one last picked on a scene page. */
  storyDifficulty: StoryDifficulty;
  /** Each arcade game's own difficulty, once the player has changed it on its ready screen; until then it plays `difficulty`. */
  ownDifficulty: Partial<Record<AppArcadeGame, Difficulty>>;
}

/** The settings as the device keeps them: strings, or null for one never stored. */
export type StoredStrings = Record<
  Exclude<keyof StoredSettings, "ownDifficulty">,
  string | null
> & { ownDifficulty: Record<AppArcadeGame, string | null> };

/** The difficulty a game plays at: its own once set there, else the shared one. */
export const difficultyOf = (
  settings: Pick<StoredSettings, "difficulty" | "ownDifficulty">,
  game: AppArcadeGame,
): Difficulty => settings.ownDifficulty[game] ?? settings.difficulty;

/**
 * The settings as stored, each value checked: a pack that is unknown or can
 * no longer be chosen asks for the language again, and any other unknown
 * value is a first launch's (Normal, base → target, WORDS, sound on, Easy).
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
    packId: listPacks().find((pack) => pack.id === stored.packId)?.id ?? null,
    difficulty:
      DIFFICULTIES.find((d) => d === stored.difficulty) ?? DEFAULT_DIFFICULTY,
    direction:
      DIRECTIONS.find((d) => d === stored.direction) ?? DEFAULT_DIRECTION,
    raceText: RACE_TEXTS.find((text) => text === stored.raceText) ?? "words",
    listeningText:
      RACE_TEXTS.find((text) => text === stored.listeningText) ?? "words",
    // On unless the player turned it off.
    sound: stored.sound === "off" ? "off" : "on",
    storyDifficulty:
      STORY_DIFFICULTIES.find((d) => d === stored.storyDifficulty) ?? "easy",
    ownDifficulty,
  };
}
