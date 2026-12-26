/**
 * Unit tests for how Dance-off's answers fit under the floor: the four
 * meanings' shared type size, and the step the sentence box and the tiles
 * are drawn at.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { firstFit } from "./answerRoom.ts";

describe("firstFit", () => {
  it("is the first step whose copy fits", () => {
    assert.equal(firstFit([46, 40, 32], 40), 1);
  });

  it("is the largest step when every copy fits", () => {
    assert.equal(firstFit([23, 20, 16], 40), 0);
  });

  it("is the smallest step when none fits", () => {
    assert.equal(firstFit([92, 80, 64], 40), 2);
  });

  it("is the largest step until every copy is laid out", () => {
    assert.equal(firstFit([46, undefined, 32], 40), 0);
  });
});
