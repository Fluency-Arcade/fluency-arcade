/**
 * Unit tests for the pitch line's strokes, drawn as plain Views (#1053).
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { pitchJoints, pitchStrokes } from "./pitchStrokes.ts";

const round = (n: number) => Math.round(n * 100) / 100;

describe("pitchStrokes", () => {
  it("draws a level line across the box, with its square ends", () => {
    const strokes = pitchStrokes(
      [
        [0, 10],
        [100, 10],
      ],
      108,
      44,
    );

    assert.deepEqual(strokes, [{ x: 54, y: 10, length: 100 + 6, angle: 0 }]);
  });

  it("stretches the points with the box, as the web's svg does, the stroke keeping its width", () => {
    const [stroke] = pitchStrokes(
      [
        [0, 0],
        [100, 44],
      ],
      216,
      22,
    );

    assert.ok(stroke);
    assert.equal(round(stroke.x), 108);
    assert.equal(round(stroke.y), 11);
    assert.equal(round(stroke.length), round(Math.hypot(200, 22) + 6));
    assert.equal(round(stroke.angle), round(Math.atan2(22, 200)));
  });

  it("gives a bent line square ends at its ends only, its bend drawn round", () => {
    const pitch: [number, number][] = [
      [0, 10],
      [50, 10],
      [100, 10],
    ];

    assert.deepEqual(pitchStrokes(pitch, 108, 44), [
      { x: 29 - 1.5, y: 10, length: 50 + 3, angle: 0 },
      { x: 79 + 1.5, y: 10, length: 50 + 3, angle: 0 },
    ]);
    assert.deepEqual(pitchJoints(pitch, 108, 44), [{ x: 54, y: 10 }]);
  });

  it("has no bend in a straight line", () => {
    assert.deepEqual(
      pitchJoints(
        [
          [0, 10],
          [100, 10],
        ],
        108,
        44,
      ),
      [],
    );
  });

  it("draws one stroke per segment of a bent line", () => {
    const strokes = pitchStrokes(
      [
        [0, 18],
        [50, 38],
        [100, 8],
      ],
      108,
      44,
    );

    assert.equal(strokes.length, 2);
    assert.ok((strokes.at(0)?.angle ?? 0) > 0);
    assert.ok((strokes.at(1)?.angle ?? 0) < 0);
  });
});
