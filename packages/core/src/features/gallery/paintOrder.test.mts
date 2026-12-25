/**
 * Unit tests for a picture's paint order (#1292): every pixel once, colour
 * by colour as the picture lists them, the same for every player.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { TOPICS } from "../../packs/topics.ts";
import { paintOrder } from "./paintOrder.ts";
import { PAINT_LETTERS, PICTURES } from "./pictures.ts";

describe("paintOrder", () => {
  for (const topic of TOPICS) {
    const order = paintOrder(topic);
    const { colours, rows } = PICTURES[topic];

    it(`${topic}: holds every pixel once`, () => {
      assert.equal(order.length, 256);
      assert.equal(
        new Set(order.map(({ x, y }) => `${String(x)},${String(y)}`)).size,
        256,
      );
      assert.ok(
        order.every(({ x, y }) => x >= 0 && x < 16 && y >= 0 && y < 16),
      );
    });

    it(`${topic}: each pixel in the colour the picture draws it in`, () => {
      for (const { x, y, colour } of order) {
        assert.equal(rows[y]?.[x], PAINT_LETTERS[colour]);
      }
    });

    it(`${topic}: colours in the order the picture lists them`, () => {
      const runs = order
        .map((pixel) => pixel.colour)
        .filter((colour, i, all) => colour !== all[i - 1]);

      assert.deepEqual(runs, colours);
    });

    it(`${topic}: the same on every call`, () => {
      assert.deepEqual(paintOrder(topic), order);
    });
  }

  it("shuffles the pixels of one colour, so a picture doesn't fill row by row", () => {
    const sky = paintOrder("food").filter((pixel) => pixel.colour === "sky");
    const rowByRow = [...sky].sort((a, b) => a.y - b.y || a.x - b.x);

    assert.notDeepEqual(sky, rowByRow);
  });

  it("shuffles each topic its own way", () => {
    const places = (topic: "food" | "home") =>
      paintOrder(topic)
        .filter((pixel) => pixel.colour === "sky")
        .slice(0, 8)
        .map(({ x, y }) => [x, y]);

    assert.notDeepEqual(places("food"), places("home"));
  });
});
