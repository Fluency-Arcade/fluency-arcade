/**
 * Unit tests for a game's typical speed and where an answer time sits on a
 * speed lanes chart.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { Reason } from "../../game/types.ts";
import { answerHeight, typicalMs } from "./answerTimes.ts";
import type { StatsAnswer } from "./wordHistory.ts";

const square = (outcome: Reason, answerMs: number | null): StatsAnswer => ({
  at: new Date(2026, 11, 1),
  minigame: "word-strike",
  direction: "toTarget",
  outcome,
  answerMs,
});

describe("typicalMs", () => {
  it("is the middle time of the right answers", () => {
    assert.equal(
      typicalMs([
        square("correct", 3000),
        square("correct", 1200),
        square("correct", 1800),
      ]),
      1800,
    );
  });

  it("is halfway between the two middle times for an even count", () => {
    assert.equal(
      typicalMs([square("correct", 1000), square("correct", 2000)]),
      1500,
    );
  });

  it("leaves out misses and untimed right answers", () => {
    assert.equal(
      typicalMs([
        square("wrong", 900),
        square("timeout", null),
        square("correct", null),
        square("correct", 2400),
      ]),
      2400,
    );
  });

  it("is null with no timed right answers", () => {
    assert.equal(typicalMs([square("wrong", 800)]), null);
    assert.equal(typicalMs([]), null);
  });
});

describe("answerHeight", () => {
  it("puts 1s at the bottom, 4s at the top and 2.5s halfway", () => {
    assert.equal(answerHeight(1000), 0);
    assert.equal(answerHeight(4000), 1);
    assert.equal(answerHeight(2500), 0.5);
  });

  it("clamps quicker and slower answers to the chart", () => {
    assert.equal(answerHeight(400), 0);
    assert.equal(answerHeight(9000), 1);
  });
});
