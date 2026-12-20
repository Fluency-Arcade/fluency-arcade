/**
 * Unit tests for the ARCADE list's cards (#823): where each opens, and
 * when and how a card shows an account's best.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { arcadeRoute, bestPlate } from "./arcadeCards.ts";

describe("arcadeRoute", () => {
  it("opens a Wordbies run, or the minigame's ready screen", () => {
    assert.equal(arcadeRoute("wordbies"), "/wordbies");
    assert.equal(arcadeRoute("typing-race"), "/play/typing-race");
    assert.equal(arcadeRoute("listening"), "/play/listening");
    assert.equal(arcadeRoute("numbers"), "/play/numbers");
  });
});

describe("bestPlate", () => {
  it("shows no plate before the best loads, or for a guest", () => {
    assert.equal(bestPlate("wordbies", undefined), null);
  });

  it("shows a best score as four digits", () => {
    assert.deepEqual(bestPlate("wordbies", 140), {
      score: "0140",
      wpm: false,
    });
    assert.deepEqual(bestPlate("listening", 0), { score: "0000", wpm: false });
    assert.deepEqual(bestPlate("numbers", 480), { score: "0480", wpm: false });
  });

  it("shows Typing race's best as its words per minute", () => {
    assert.deepEqual(bestPlate("typing-race", 48), { score: "48", wpm: true });
  });
});
