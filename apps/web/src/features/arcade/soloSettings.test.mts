/**
 * Unit tests for the difficulties this browser keeps once a level check
 * ends (#1344): a game never set follows the level, a game set keeps its own.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";

import { SETTING_KEYS } from "@fluency-arcade/core/config/game";
import { gameSettingKey } from "@fluency-arcade/core/features/arcade/arcadeGames";

/** The browser's storage, stood in for by a map. */
const stored = new Map<string, string>();

Object.assign(globalThis, {
  window: {
    localStorage: {
      getItem: (key: string) => stored.get(key) ?? null,
      setItem: (key: string, value: string) => stored.set(key, value),
    },
  },
});

const { setLevelDifficulty } = await import("./soloSettings.ts");

const own = (game: "wordbies" | "listening") =>
  gameSettingKey(SETTING_KEYS.difficulty, game);

describe("setLevelDifficulty", () => {
  beforeEach(() => {
    stored.clear();
  });

  it("starts a game whose difficulty was never changed on the level's", () => {
    setLevelDifficulty("easy");

    // Nothing is kept for the game, so it plays the shared difficulty.
    assert.equal(stored.get(own("listening")), undefined);
    assert.equal(stored.get(SETTING_KEYS.difficulty), "easy");
  });

  it("leaves a game the player set on its own difficulty", () => {
    stored.set(own("wordbies"), "hard");
    setLevelDifficulty("easy");

    assert.equal(stored.get(own("wordbies")), "hard");
    assert.equal(stored.get(own("listening")), undefined);
    assert.equal(stored.get(SETTING_KEYS.difficulty), "easy");
  });
});
