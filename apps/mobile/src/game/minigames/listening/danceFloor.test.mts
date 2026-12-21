/**
 * Unit tests for Dance-off's floor in the app (#1118), as the web's
 * `DanceScene` and `DanceLane` draw it: Stik's and Boom's poses, and the
 * note hopping a pip every two beats of the round's fuse.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { DuelState } from "@fluency-arcade/core/game/duel";
import type { Outcome, PlayedRound } from "@fluency-arcade/core/game/types";

import {
  boomPose,
  laneFrame,
  noteSteps,
  pipLitSteps,
  stikPose,
} from "./danceFloor.ts";

type Floor = Pick<DuelState, "phase" | "outcome" | "rounds">;

const round = (reason: PlayedRound["reason"]) => ({ reason }) as PlayedRound;

const resolving = (
  outcome: Partial<Outcome>,
  rounds: PlayedRound[] = [round("correct")],
): Floor => ({
  phase: "resolving",
  outcome: outcome as Outcome,
  rounds,
});

const BEAT_MS = 500;

describe("stikPose", () => {
  it("holds still on the ready screen and in the countdown", () => {
    for (const phase of ["idle", "countdown"] as const) {
      assert.deepEqual(
        stikPose({ phase, outcome: null, rounds: [] }, BEAT_MS),
        {
          frame: 0,
        },
      );
    }
  });

  it("bobs on every other beat while a round runs", () => {
    assert.deepEqual(
      stikPose({ phase: "playing", outcome: null, rounds: [] }, BEAT_MS),
      { frame: 0, frames: 2, ms: 1_000 },
    );
  });

  it("dances a move on a right answer, the next one each round", () => {
    const once = stikPose(resolving({ loser: "rival" }), BEAT_MS);
    const twice = stikPose(
      resolving({ loser: "rival" }, [round("correct"), round("correct")]),
      BEAT_MS,
    );

    assert.deepEqual(once, { frame: 2, frames: 2, ms: 320 });
    assert.deepEqual(twice, { frame: 6, frames: 2, ms: 320 });
  });

  it("strikes the stage move as a stage clears", () => {
    assert.deepEqual(
      stikPose(resolving({ loser: "rival", stageCleared: true }), BEAT_MS),
      { frame: 8, frames: 2, ms: 360 },
    );
  });

  it("slips on a miss or a late answer", () => {
    assert.deepEqual(stikPose(resolving({ loser: "you" }), BEAT_MS), {
      frame: 10,
      frames: 2,
      ms: 300,
    });
  });

  it("puts his arms up at game over", () => {
    assert.deepEqual(
      stikPose({ phase: "gameOver", outcome: null, rounds: [] }, BEAT_MS),
      { frame: 2, frames: 2, ms: 500 },
    );
  });
});

describe("boomPose", () => {
  it("holds still on the ready screen", () => {
    assert.deepEqual(
      boomPose({ phase: "idle", outcome: null, rounds: [] }, false, BEAT_MS),
      { frame: 0 },
    );
  });

  it("calls on every beat while the word is said, and bobs after", () => {
    const playing: Floor = { phase: "playing", outcome: null, rounds: [] };

    assert.deepEqual(boomPose(playing, true, BEAT_MS), {
      frame: 2,
      frames: 2,
      ms: 500,
    });
    assert.deepEqual(boomPose(playing, false, BEAT_MS), {
      frame: 0,
      frames: 2,
      ms: 1_000,
    });
  });

  it("smiles at a right answer and game over, and frowns at a miss", () => {
    assert.deepEqual(boomPose(resolving({ loser: "rival" }), false, BEAT_MS), {
      frame: 4,
    });
    assert.deepEqual(boomPose(resolving({ loser: "you" }), false, BEAT_MS), {
      frame: 5,
    });
    assert.deepEqual(
      boomPose(
        { phase: "gameOver", outcome: null, rounds: [] },
        false,
        BEAT_MS,
      ),
      { frame: 4 },
    );
  });
});

describe("the lane", () => {
  it("moves the note a pip closer to Stik every eighth of the fuse", () => {
    assert.deepEqual(noteSteps(), [0, -10, -20, -30, -40, -50, -60, -70]);
  });

  it("lights each pip as the note lands on it, and keeps it lit", () => {
    assert.deepEqual(pipLitSteps(0), [1, 1, 1, 1, 1, 1, 1, 1]);
    assert.deepEqual(pipLitSteps(3), [0, 0, 0, 1, 1, 1, 1, 1]);
    assert.deepEqual(pipLitSteps(7), [0, 0, 0, 0, 0, 0, 0, 1]);
  });

  it("turns teal on a right answer and stays lit on a miss", () => {
    assert.equal(laneFrame(undefined), 0);
    assert.equal(laneFrame("rival"), 2);
    assert.equal(laneFrame("you"), 1);
  });
});
