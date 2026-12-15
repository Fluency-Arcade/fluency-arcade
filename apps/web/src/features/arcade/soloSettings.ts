import {
  DEFAULT_DIFFICULTY,
  DEFAULT_DIRECTION,
  DIFFICULTIES,
  DIRECTIONS,
  SETTING_KEYS,
} from "@fluency-arcade/core/config/game";
import {
  type ArcadeGame,
  gameSettingKey,
  ownOrShared,
} from "@fluency-arcade/core/features/arcade/arcadeGames";
import type { Difficulty, Direction } from "@fluency-arcade/core/game/types";

import { storedSetting } from "../../lib/storedSetting";

/**
 * The shared difficulty and direction, kept in this browser (ADR 0011). A
 * first visit gets Normal, base → target. Study mode, the hub's tips and
 * practice duels use them; each arcade game starts from the shared
 * difficulty and then keeps its own.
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

/** The arcade games that have a difficulty; Ticket office has none. */
export type DifficultyGame = Exclude<ArcadeGame, "numbers">;

/** A game's own difficulty as stored: `unset` until the player first changes it there. */
const ownDifficulty = (game: DifficultyGame) =>
  storedSetting<Difficulty | "unset">(
    gameSettingKey(SETTING_KEYS.difficulty, game),
    ["unset", ...DIFFICULTIES],
    "unset",
  );

const OWN_DIFFICULTY = {
  wordbies: ownDifficulty("wordbies"),
  "typing-race": ownDifficulty("typing-race"),
  listening: ownDifficulty("listening"),
} satisfies Record<DifficultyGame, unknown>;

/**
 * A game's difficulty (#823): its own once the player has changed it on
 * its ready screen, else the shared one. A null game (a practice duel)
 * reads and sets the shared one.
 */
export function useGameDifficulty(game: DifficultyGame | null) {
  const own = game ? OWN_DIFFICULTY[game] : difficultySetting;
  const shared = difficultySetting.useValue();

  return {
    value: ownOrShared(own.useValue(), DIFFICULTIES, shared),
    set: (d: Difficulty) => {
      own.set(d);
    },
  };
}

/** The level check's result: the shared difficulty and every game's own. */
export function setEveryDifficulty(d: Difficulty) {
  difficultySetting.set(d);

  for (const own of Object.values(OWN_DIFFICULTY)) {
    own.set(d);
  }
}
