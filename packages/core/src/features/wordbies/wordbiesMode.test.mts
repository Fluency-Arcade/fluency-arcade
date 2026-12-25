/**
 * Unit tests for how a Wordbies run is played at each difficulty on the
 * web (#1252): EASY picks, NORMAL types with letters, HARD types with
 * none at NORMAL's speed.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { wordbiesHowToSteps, wordbiesMode } from "./wordbiesMode.ts";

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

describe("wordbiesHowToSteps", () => {
  it("picks from four on EASY, with no step for the letters (#1253)", () => {
    assert.deepEqual(wordbiesHowToSteps(wordbiesMode("easy")), [
      "wordbies.howTo.steps.0",
      "wordbies.howTo.pickStep",
    ]);
  });

  it("types on NORMAL, and its tag fills in", () => {
    assert.deepEqual(wordbiesHowToSteps(wordbiesMode("normal")), [
      "wordbies.howTo.steps.0",
      "wordbies.howTo.steps.1",
      "wordbies.howTo.steps.2",
    ]);
  });

  it("types on HARD, where no tag fills in", () => {
    assert.deepEqual(wordbiesHowToSteps(wordbiesMode("hard")), [
      "wordbies.howTo.steps.0",
      "wordbies.howTo.steps.1",
    ]);
  });
});
