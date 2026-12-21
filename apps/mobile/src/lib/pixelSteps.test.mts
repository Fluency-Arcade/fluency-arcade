/**
 * Unit tests for the stepped motion of the app's pixel art.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { gridCells, heldRange, keyframes, stepRange } from "./pixelSteps.ts";

/** The value a stepped range gives at `p`, read the way Animated's interpolation does (the first matching segment). */
function at(range: ReturnType<typeof heldRange>, p: number): number {
  const { inputRange, outputRange } = range;

  for (let i = 1; i < inputRange.length; i++) {
    if (p <= inputRange[i]) {
      const [a, b] = [inputRange[i - 1], inputRange[i]];
      const t = b === a ? 0 : (p - a) / (b - a);

      return outputRange[i - 1] + t * (outputRange[i] - outputRange[i - 1]);
    }
  }

  return outputRange[outputRange.length - 1];
}

describe("stepRange", () => {
  const walk = stepRange(4, 200, 0);

  it("holds each step until the next, never easing between them", () => {
    assert.equal(at(walk, 0), 200);
    assert.equal(at(walk, 0.1), 200);
    assert.equal(at(walk, 0.3), 150);
    assert.equal(at(walk, 0.74), 100);
  });

  it("holds its last step to the end, so a sheet's frames never run past the last", () => {
    assert.equal(at(walk, 1), 50);
  });

  it("only ever moves forward through its input, as Animated asks", () => {
    const { inputRange } = walk;

    assert.ok(inputRange.every((x, i) => i === 0 || x >= inputRange[i - 1]));
  });

  it("steps a sprite sheet's frames one frame width at a time", () => {
    const frames = stepRange(4, 0, -4 * 64);

    assert.equal(at(frames, 0.2), 0);
    assert.equal(at(frames, 0.3), -64);
    assert.equal(at(frames, 0.9), -192);
  });
});

describe("heldRange", () => {
  it("holds each value for an equal share of the loop, with no easing between", () => {
    assert.deepEqual(heldRange([5, -6, 0]), {
      inputRange: [0, 1 / 3, 1 / 3, 2 / 3, 2 / 3, 1],
      outputRange: [5, 5, -6, -6, 0, 0],
    });
  });

  it("holds a single value the whole loop", () => {
    assert.deepEqual(heldRange([2]), {
      inputRange: [0, 1],
      outputRange: [2, 2],
    });
  });
});

describe("keyframes", () => {
  /** The value at `t` of the way through: the easing picks the step, the keyframes are read straight between their offsets. */
  const play = (
    frames: ReturnType<typeof keyframes>,
    values: number[],
    t: number,
  ) =>
    at(
      { inputRange: frames.inputRange, outputRange: values },
      frames.easing(t),
    );

  it("holds each keyframe until the next one, as CSS's steps(1, end) does", () => {
    // The web's boardJolt: 0, -10px at 12%, 10px at 25% … 0 from 75%.
    const jolt = keyframes([0, 0.12, 0.25, 0.37, 0.5, 0.62, 0.75, 1]);
    const values = [0, -10, 10, -8, 8, -4, 0, 0];

    assert.equal(play(jolt, values, 0.05), 0);
    assert.equal(play(jolt, values, 0.12), -10);
    assert.equal(play(jolt, values, 0.24), -10);
    assert.equal(play(jolt, values, 0.3), 10);
    assert.equal(play(jolt, values, 0.7), -4);
    assert.equal(play(jolt, values, 0.9), 0);
  });

  it("splits each keyframe's span into equal steps (steps(n, end))", () => {
    // The web's matchShake: 0, -6px at 25%, 6px at 75%, 0 at the end, in 4 steps each.
    const shake = keyframes([0, 0.25, 0.75, 1], 4);
    const values = [0, -6, 6, 0];

    assert.equal(play(shake, values, 0.01), 0);
    assert.equal(play(shake, values, 0.07), -1.5);
    assert.equal(play(shake, values, 0.24), -4.5);
    assert.equal(play(shake, values, 0.25), -6);
    assert.equal(play(shake, values, 0.4), -3);
    assert.equal(play(shake, values, 0.99), 1.5);
  });

  it("ends on the last keyframe, where the web's animation leaves it", () => {
    // Like the web's countBeat (scale 1.5 to 1 in 3 steps), from 3 to 0: 3, 2, 1, then 0.
    const beat = keyframes([0, 1], 3);

    assert.equal(play(beat, [3, 0], 0.5), 2);
    assert.equal(play(beat, [3, 0], 0.9), 1);
    assert.equal(play(beat, [3, 0], 1), 0);
  });

  it("only ever moves forward through its input, as Animated asks", () => {
    const { inputRange, easing } = keyframes([0, 0.6, 0.61, 1], 2);
    const ts = Array.from({ length: 101 }, (_, i) => i / 100);

    assert.deepEqual(inputRange, [0, 0.6, 0.61, 1]);
    assert.ok(ts.every((t, i) => i === 0 || easing(t) >= easing(ts[i - 1])));
  });
});

describe("gridCells", () => {
  it("reads a sheet's frames left to right, then row by row", () => {
    assert.deepEqual(gridCells([0, 1, 3, 4, 11], 4), {
      columns: [0, 1, 3, 0, 3],
      rows: [0, 0, 0, 1, 2],
    });
  });

  it("keeps a one-row sheet on its first row", () => {
    assert.deepEqual(gridCells([0, 1, 2], 3), {
      columns: [0, 1, 2],
      rows: [0, 0, 0],
    });
  });
});
