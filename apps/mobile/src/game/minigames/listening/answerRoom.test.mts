/**
 * Unit tests for how Dance-off's answers fit under the floor: the four
 * meanings' shared type size, and the step the sentence box and the tiles
 * are drawn at.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { firstFit, pickFont } from "./answerRoom.ts";

describe("pickFont", () => {
  /** A 320dp phone's option, inside its padding and edges. */
  const narrow = { width: 121, height: 68, fontScale: 1 };

  it("is the full 20 when every meaning is short", () => {
    assert.equal(pickFont(["dog", "house", "to eat", "red"], narrow), 20);
  });

  it("shrinks all four to the longest meaning, still readable at 320dp", () => {
    const font = pickFont(
      ["dog", "older brother (said by a woman)", "red", "cat"],
      narrow,
    );

    assert.ok(font >= 12 && font < 20, String(font));
  });

  it("keeps a long word whole rather than breaking it between its letters", () => {
    // 14 letters at 0.55 em each fit 121 only up to 15.
    assert.equal(pickFont(["representative", "a", "b", "c"], narrow), 15);
  });

  it("wraps Japanese, which has no spaces, between its characters", () => {
    assert.equal(
      pickFont(["ショッピングモール", "犬", "猫", "赤"], narrow),
      20,
    );
  });

  it("stays on one line where the option has the height of one", () => {
    const low = { width: 170, height: 30, fontScale: 1 };

    // 20 letters are 11 ems: 15 a line.
    assert.equal(pickFont(["to go out for a walk", "a", "b", "c"], low), 15);
  });

  it("counts the phone's own text size, so larger text still fits", () => {
    const large = pickFont(["representative", "a", "b", "c"], {
      ...narrow,
      fontScale: 1.5,
    });

    assert.equal(large, 10);
  });
});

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
