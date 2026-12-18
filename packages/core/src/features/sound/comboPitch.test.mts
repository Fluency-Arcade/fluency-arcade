/**
 * Unit tests for the arcade games' shared combo pitch: a right answer's
 * sound climbs a step for each right answer in a row.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { COMBO_SEMITONES, comboStep } from "./comboPitch.ts";

const STEPS = ["a", "b", "c", "d"] as const;

describe("comboStep", () => {
  it("has a step for every pitch of the combo", () => {
    assert.equal(COMBO_SEMITONES.length, STEPS.length);
  });

  it("starts on the first step, the plain sound, unraised", () => {
    assert.equal(COMBO_SEMITONES[0], 0);
    assert.equal(comboStep(STEPS, 1), "a");
  });

  it("climbs a step for each right answer in a row", () => {
    assert.deepEqual(
      [1, 2, 3, 4].map((combo) => comboStep(STEPS, combo)),
      ["a", "b", "c", "d"],
    );
  });

  it("stays on the top step for a longer combo", () => {
    assert.equal(comboStep(STEPS, 9), "d");
  });

  it("plays the first step with no combo yet", () => {
    assert.equal(comboStep(STEPS, 0), "a");
  });

  it("each step is higher than the one before", () => {
    assert.deepEqual(
      COMBO_SEMITONES,
      [...new Set(COMBO_SEMITONES)].toSorted((a, b) => a - b),
    );
  });
});
