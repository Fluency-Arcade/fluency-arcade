/**
 * Unit tests for Road signs' sign time (#1318).
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { DIFFICULTIES } from "../../config/game.ts";
import { signTime } from "./signTime.ts";

describe("signTime", () => {
  it("gives NORMAL's signs 1.6 s at stage 1, 0.85 of the last each stage, down to 0.4 s from stage 10", () => {
    assert.deepEqual(
      Array.from({ length: 12 }, (_, i) => signTime(i + 1, "normal")),
      [1600, 1360, 1160, 980, 840, 710, 600, 510, 440, 400, 400, 400],
    );
  });

  it("gives HARD the same times as NORMAL: its two signs are what is harder", () => {
    for (let stage = 1; stage <= 12; stage += 1) {
      assert.equal(signTime(stage, "hard"), signTime(stage, "normal"));
    }
  });

  it("gives EASY 2.2 s at stage 1, down to 0.55 s", () => {
    assert.deepEqual(
      Array.from({ length: 11 }, (_, i) => signTime(i + 1, "easy")),
      [2200, 1870, 1590, 1350, 1150, 980, 830, 710, 600, 550, 550],
    );
  });

  it("never goes under the shortest, however far the run gets", () => {
    const shortest = { easy: 550, normal: 400, hard: 400 };

    for (const difficulty of DIFFICULTIES) {
      assert.equal(signTime(500, difficulty), shortest[difficulty]);
    }
  });

  it("treats a stage before the first as the first", () => {
    assert.equal(signTime(0, "normal"), 1600);
  });
});
