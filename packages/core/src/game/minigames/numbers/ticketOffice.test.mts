/**
 * Unit tests for Ticket office's view rules: which traveller comes to the
 * hatch each round, who waits in the queue, the traveller's face and
 * HOW TO PLAY's steps.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { FUSE_SEGMENTS } from "../../../config/game.ts";
import {
  queueAt,
  queueLength,
  ticketHowToSteps,
  travellerAt,
  travellerFace,
  TRAVELLERS,
} from "./ticketOffice.ts";

describe("travellerAt", () => {
  it("is one of the six travellers, the same for the same duel and round", () => {
    for (let n = 0; n < 30; n++) {
      assert.ok(TRAVELLERS.includes(travellerAt(1234, n)));
      assert.equal(travellerAt(1234, n), travellerAt(1234, n));
    }
  });

  it("never sends the same traveller twice in a row", () => {
    for (const seed of [1, 99, 1_700_000_000_000]) {
      for (let n = 1; n < 40; n++) {
        assert.notEqual(travellerAt(seed, n), travellerAt(seed, n - 1));
      }
    }
  });

  it("is a cat, a commuter or a frog kid, each in two colours", () => {
    assert.deepEqual(TRAVELLERS, [
      "cat",
      "commuter",
      "frog",
      "greyCat",
      "pinkCommuter",
      "purpleFrog",
    ]);
  });

  it("deals all six over a duel, in a different order in another duel", () => {
    const run = (seed: number) =>
      Array.from({ length: 40 }, (_, n) => travellerAt(seed, n)).join();

    assert.equal(new Set(run(5).split(",")).size, 6);
    assert.notEqual(run(5), run(6));
  });
});

describe("queueLength", () => {
  it("on a wide platform is two at stage 1 and longer each rush hour, up to five", () => {
    assert.equal(queueLength(1, "wide"), 2);
    assert.equal(queueLength(2, "wide"), 4);
    assert.equal(queueLength(3, "wide"), 5);
    assert.equal(queueLength(9, "wide"), 5);
  });

  it("on a phone's deeper platform is three at stage 1, then up to seven along the rope", () => {
    assert.equal(queueLength(1, "phone"), 3);
    assert.equal(queueLength(2, "phone"), 7);
    assert.equal(queueLength(9, "phone"), 7);
  });
});

describe("queueAt", () => {
  it("is the next travellers to come to the hatch, in order", () => {
    assert.deepEqual(queueAt(7, 4, 2), [travellerAt(7, 5), travellerAt(7, 6)]);
  });
});

describe("travellerFace", () => {
  const playing = { phase: "playing", outcome: null } as const;

  it("talks while the prompt is said, and stands while the player types", () => {
    assert.equal(
      travellerFace({ ...playing, speaking: true, fuseLit: FUSE_SEGMENTS }),
      "talk",
    );
    assert.equal(
      travellerFace({ ...playing, speaking: false, fuseLit: FUSE_SEGMENTS }),
      "stand",
    );
  });

  it("waits once half the patience has run down", () => {
    const half = FUSE_SEGMENTS / 2;

    assert.equal(
      travellerFace({ ...playing, speaking: false, fuseLit: half + 1 }),
      "stand",
    );
    assert.equal(
      travellerFace({ ...playing, speaking: false, fuseLit: half }),
      "wait",
    );
  });

  it("taps a foot in the last quarter of their patience", () => {
    const quarter = FUSE_SEGMENTS / 4;

    assert.equal(
      travellerFace({ ...playing, speaking: false, fuseLit: quarter + 1 }),
      "wait",
    );
    assert.equal(
      travellerFace({ ...playing, speaking: false, fuseLit: quarter }),
      "tap",
    );
    assert.equal(
      travellerFace({ ...playing, speaking: true, fuseLit: quarter }),
      "talk",
    );
  });

  it("is happy when served, and cross on a wrong ticket or out of patience", () => {
    const after = (reason: "correct" | "wrong" | "timeout") =>
      travellerFace({
        phase: "resolving",
        outcome: { reason },
        speaking: false,
        fuseLit: 0,
      });

    assert.equal(after("correct"), "happy");
    assert.equal(after("wrong"), "cross");
    assert.equal(after("timeout"), "cross");
  });
});

describe("ticketHowToSteps", () => {
  it("picks from four at EASY, types at NORMAL, and types by ear at HARD (#1248)", () => {
    assert.deepEqual(ticketHowToSteps("easy"), [
      "minigameInfo.numbers.steps.0",
      "numbers.pickStep",
      "minigameInfo.numbers.steps.2",
    ]);
    assert.deepEqual(ticketHowToSteps("normal"), [
      "minigameInfo.numbers.steps.0",
      "minigameInfo.numbers.steps.1",
      "minigameInfo.numbers.steps.2",
    ]);
    assert.deepEqual(ticketHowToSteps("hard"), [
      "numbers.hardAskStep",
      "minigameInfo.numbers.steps.1",
      "minigameInfo.numbers.steps.2",
    ]);
  });
});
