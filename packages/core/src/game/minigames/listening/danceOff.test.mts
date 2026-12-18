/**
 * Unit tests for Dance-off's beat (#827): its BPM from the fuse, the drum
 * loop's playback rate, and the combos it shows.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { PlayedRound, Reason } from "../../types.ts";
import {
  beatLoopRate,
  beatsLeftAt,
  beatsPerMinute,
  bestCombo,
  comboLost,
} from "./danceOff.ts";

const played = (reasons: Reason[]): PlayedRound[] =>
  reasons.map((reason, i) => ({
    round: {} as PlayedRound["round"],
    reason,
    answerMs: null,
    atMs: i,
    stage: 1,
  }));

describe("beatsPerMinute", () => {
  it("fits 16 beats into the fuse: 960 over its seconds, rounded", () => {
    assert.equal(beatsPerMinute(11_000), 87);
    assert.equal(beatsPerMinute(10_000), 96);
    assert.equal(beatsPerMinute(9_000), 107);
    assert.equal(beatsPerMinute(5_000), 192);
  });
});

describe("beatLoopRate", () => {
  it("plays the 120 BPM loop at the fuse's own beat, unrounded", () => {
    assert.equal(beatLoopRate(8_000), 1);
    assert.equal(beatLoopRate(10_000), 0.8);
    assert.ok(Math.abs(beatLoopRate(11_000) - 960 / 11 / 120) < 1e-9);
  });
});

describe("bestCombo", () => {
  it("is the longest run of right answers", () => {
    assert.equal(
      bestCombo(
        played([
          "correct",
          "correct",
          "wrong",
          "correct",
          "correct",
          "correct",
        ]),
      ),
      3,
    );
  });

  it("is 0 with no right answer", () => {
    assert.equal(bestCombo(played(["timeout", "wrong"])), 0);
    assert.equal(bestCombo([]), 0);
  });
});

describe("comboLost", () => {
  it("is the run of right answers the last round's miss ended", () => {
    assert.equal(comboLost(played(["correct", "correct", "timeout"])), 2);
    assert.equal(
      comboLost(played(["correct", "wrong", "correct", "wrong"])),
      1,
    );
  });

  it("is 0 when the last round was right, or nothing was running", () => {
    assert.equal(comboLost(played(["correct", "correct"])), 0);
    assert.equal(comboLost(played(["wrong", "wrong"])), 0);
    assert.equal(comboLost([]), 0);
  });
});

describe("beatsLeftAt", () => {
  it("counts the round's 16 beats down as its fuse runs", () => {
    assert.equal(beatsLeftAt(16_000, 16_000), 16);
    assert.equal(beatsLeftAt(15_999, 16_000), 16);
    assert.equal(beatsLeftAt(4_000, 16_000), 4);
    assert.equal(beatsLeftAt(3_999, 16_000), 4);
    assert.equal(beatsLeftAt(1, 16_000), 1);
  });

  it("is none once the time is up", () => {
    assert.equal(beatsLeftAt(0, 16_000), 0);
    assert.equal(beatsLeftAt(-50, 16_000), 0);
  });
});
