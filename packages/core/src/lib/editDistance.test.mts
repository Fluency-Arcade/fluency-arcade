/**
 * Unit tests for edit distance, which ranks close wrong options.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { editDistance } from "./editDistance.ts";

/** The edit distance between two texts' code points. */
const distance = (a: string, b: string) =>
  editDistance(Array.from(a), Array.from(b));

describe("editDistance", () => {
  it("counts the letters changed, added or dropped", () => {
    assert.equal(distance("peu", "peu"), 0);
    assert.equal(distance("peu", "pou"), 1);
    assert.equal(distance("peu", "pour"), 2);
    assert.equal(distance("peu", "plus"), 2);
    assert.equal(distance("", "abc"), 3);
    assert.equal(distance("kitten", "sitting"), 3);
  });

  it("counts a Hangul syllable as one letter", () => {
    assert.equal(distance("사다", "싸다"), 1);
    assert.equal(distance("사다", "살다"), 1);
    assert.equal(distance("사다", "가르치다"), 3);
  });

  it("counts by code point, so a letter outside the BMP is one", () => {
    assert.equal(distance("𠀋a", "𠀌a"), 1);
  });
});
