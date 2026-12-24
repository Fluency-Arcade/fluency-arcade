/**
 * Unit tests for the device-pixel grid pixel art is laid out on.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { pixelEdge } from "./pixelGrid.ts";

/** Densities seen on phones: whole ones and the fractional ones that showed seams. */
const RATIOS = [1, 2, 3, 2.625, 3.375, 2.75, 1.5];
const SIZES = [1, 1.5, 1.75, 2, 3, 4, 6, 7 / 5];

/** React Native's `PixelRatio.roundToNearestPixel` on a screen of `ratio` device pixels per point. */
const nearestPixel = (ratio: number) => (points: number) =>
  Math.round(points * ratio) / ratio;

/** Equal but for floating-point error, far below a device pixel. */
const same = (a: number, b: number) => Math.abs(a - b) < 1e-9;

/** Close enough to a whole number that the device draws it on that pixel. */
const whole = (n: number) => same(n, Math.round(n));

describe("pixelEdge", () => {
  for (const ratio of RATIOS) {
    for (const px of SIZES) {
      it(`puts every edge on a device pixel at ${px}pt, density ${ratio}`, () => {
        for (let i = 0; i <= 40; i++) {
          assert.ok(
            whole(pixelEdge(i, px, nearestPixel(ratio)) * ratio),
            `edge ${i}`,
          );
        }
      });

      it(`lets rows meet with no gap or overlap and add up to the full size at ${px}pt, density ${ratio}`, () => {
        const n = 16;
        const heights = Array.from(
          { length: n },
          (_, y) =>
            pixelEdge(y + 1, px, nearestPixel(ratio)) -
            pixelEdge(y, px, nearestPixel(ratio)),
        );
        let top = pixelEdge(0, px, nearestPixel(ratio));

        for (let y = 0; y < n; y++) {
          assert.ok(
            same(top, pixelEdge(y, px, nearestPixel(ratio))),
            `row ${y} starts where the last ends`,
          );
          assert.ok(heights[y] > 0, `row ${y} has a height`);
          top += heights[y];
        }

        assert.ok(same(top, pixelEdge(n, px, nearestPixel(ratio))));
        assert.ok(
          Math.abs(pixelEdge(n, px, nearestPixel(ratio)) - n * px) <=
            0.5 / ratio + 1e-9,
        );
      });
    }
  }

  it("leaves whole densities as they were", () => {
    for (const ratio of [1, 2, 3]) {
      for (const px of [1, 2, 3, 4, 6]) {
        for (let i = 0; i <= 20; i++) {
          assert.equal(pixelEdge(i, px, nearestPixel(ratio)), i * px);
        }
      }
    }
  });
});
