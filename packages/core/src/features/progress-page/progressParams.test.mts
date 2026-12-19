/**
 * Unit tests for the Progress page's switches as an address names them
 * (#596, #606): the window, 4 WEEKS when it is missing or unknown; the
 * breakdown table's switch (#605), GAME when missing or unknown.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { readBy, readWindow } from "./progressParams.ts";

describe("readWindow", () => {
  it("reads the window, 4 WEEKS when missing or unknown", () => {
    assert.equal(readWindow({ window: "3m" }), "3m");
    assert.equal(readWindow({ window: ["all", "3m"] }), "all");
    assert.equal(readWindow({}), "4w");
    assert.equal(readWindow({ window: "1y" }), "4w");
  });
});

describe("readBy", () => {
  it("reads the breakdown, GAME when missing or unknown", () => {
    assert.equal(readBy({ by: "difficulty" }), "difficulty");
    assert.equal(readBy({ by: ["prompt", "game"] }), "prompt");
    assert.equal(readBy({}), "game");
    assert.equal(readBy({ by: "tier" }), "game");
  });
});
