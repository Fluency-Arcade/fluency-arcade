/**
 * Unit tests for how a Wordbies run is played at each difficulty on the
 * web (#1252): EASY picks, NORMAL types with letters, HARD types with
 * none at NORMAL's speed.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { wordbiesMode } from "./wordbiesMode.ts";

describe("wordbiesMode", () => {
  it("picks from four on EASY, at EASY's pace, with no letters", () => {
    assert.deepEqual(wordbiesMode("easy"), {
      pace: "easy",
      answerBy: "pick",
      letters: false,
    });
  });

  it("types on NORMAL, its tags filling in letters", () => {
    assert.deepEqual(wordbiesMode("normal"), {
      pace: "normal",
      answerBy: "type",
      letters: true,
    });
  });

  it("types on HARD with no letters, at NORMAL's pace, not faster", () => {
    assert.deepEqual(wordbiesMode("hard"), {
      pace: "normal",
      answerBy: "type",
      letters: false,
    });
  });
});
