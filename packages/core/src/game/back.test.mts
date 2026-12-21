/**
 * Unit tests for where a game's BACK goes (#1175).
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { backToReady } from "./back.ts";

describe("backToReady", () => {
  it("steps a game with settings back to its ready screen from a round or game over", () => {
    assert.equal(backToReady("countdown", true), true);
    assert.equal(backToReady("playing", true), true);
    assert.equal(backToReady("resolving", true), true);
    assert.equal(backToReady("gameOver", true), true);
  });

  it("leaves from the ready screen", () => {
    assert.equal(backToReady("idle", true), false);
  });

  it("always leaves a game with no settings to change (a practice duel, the daily challenge)", () => {
    assert.equal(backToReady("playing", false), false);
    assert.equal(backToReady("gameOver", false), false);
  });
});
