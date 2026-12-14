import {
  DEFAULT_DIFFICULTY,
  DEFAULT_DIRECTION,
  DIFFICULTIES,
  DIRECTIONS,
  SETTING_KEYS,
} from "@fluency-arcade/core/config/game";
import type { Difficulty, Direction } from "@fluency-arcade/core/game/types";

import { storedSetting } from "../../lib/storedSetting";

/**
 * The difficulty and direction last picked on the minigame cards, kept in
 * this browser (ADR 0011), so the Single player area uses them. A first
 * visit gets Normal, base → target.
 */
const difficultySetting = storedSetting<Difficulty>(
  SETTING_KEYS.difficulty,
  DIFFICULTIES,
  DEFAULT_DIFFICULTY,
);
const directionSetting = storedSetting<Direction>(
  SETTING_KEYS.direction,
  DIRECTIONS,
  DEFAULT_DIRECTION,
);

export interface SoloSettings {
  difficulty: Difficulty;
  direction: Direction;
  setDifficulty: (d: Difficulty) => void;
  setDirection: (d: Direction) => void;
}

export function useSoloSettings(): SoloSettings {
  return {
    difficulty: difficultySetting.useValue(),
    direction: directionSetting.useValue(),
    setDifficulty: difficultySetting.set,
    setDirection: directionSetting.set,
  };
}
