/**
 * Unit tests for the game over nudges after a level check (#769).
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { levelNudge } from "./levelNudge.ts";

describe("levelNudge", () => {
  it("offers a move up at 90% or more right over 10 or more rounds", () => {
    assert.deepEqual(levelNudge(10, 9, "normal"), { move: "up", to: "hard" });
    assert.deepEqual(levelNudge(20, 19, "easy"), { move: "up", to: "normal" });
  });

  it("offers a move down at 40% or fewer right", () => {
    assert.deepEqual(levelNudge(20, 7, "normal"), {
      move: "down",
      to: "easy",
    });
    assert.deepEqual(levelNudge(10, 4, "hard"), { move: "down", to: "normal" });
  });

  it("offers nothing in between, under 10 rounds, or past the ends", () => {
    assert.equal(levelNudge(10, 8, "normal"), null);
    assert.equal(levelNudge(10, 5, "normal"), null);
    assert.equal(levelNudge(9, 9, "normal"), null);
    assert.equal(levelNudge(9, 0, "normal"), null);
    assert.equal(levelNudge(10, 10, "hard"), null);
    assert.equal(levelNudge(10, 0, "easy"), null);
  });
});
