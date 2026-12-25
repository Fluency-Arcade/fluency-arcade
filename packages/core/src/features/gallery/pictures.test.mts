/**
 * Unit tests for the gallery's pictures (#1292): one per topic, each a full
 * 16 × 16 canvas drawn only in its own colours.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { TOPICS } from "../../packs/topics.ts";
import { PAINT_LETTERS, PICTURE_SIZE, PICTURES } from "./pictures.ts";

describe("the gallery's pictures", () => {
  it("has a picture for every topic", () => {
    assert.deepEqual(Object.keys(PICTURES).sort(), [...TOPICS].sort());
  });

  it("gives each of the twelve palette colours its own letter", () => {
    const letters = Object.values(PAINT_LETTERS);

    assert.equal(letters.length, 12);
    assert.equal(new Set(letters).size, 12);
    assert.ok(letters.every((letter) => letter.length === 1));
  });

  for (const topic of TOPICS) {
    const { colours, rows } = PICTURES[topic];

    it(`${topic}: sixteen rows of sixteen letters`, () => {
      assert.equal(PICTURE_SIZE, 16);
      assert.equal(rows.length, 16);
      assert.deepEqual(
        rows.map((row) => row.length),
        Array.from({ length: 16 }, () => 16),
      );
    });

    it(`${topic}: at most seven colours, the outline's ink first, none twice`, () => {
      assert.ok(colours.length <= 7);
      assert.equal(new Set(colours).size, colours.length);
      assert.equal(colours.at(0), "ink");
    });

    it(`${topic}: drawn in its own colours, every one of them used`, () => {
      const used = new Set(rows.join(""));

      assert.deepEqual(
        [...used].sort(),
        colours.map((colour) => PAINT_LETTERS[colour]).sort(),
      );
    });
  }
});
