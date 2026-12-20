/**
 * Unit tests for the account menu's Wordbook count: the items ever missed.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { missedCount } from "./missedCount.ts";

const entries = (...misses: number[]) => misses.map((m) => ({ misses: m }));

describe("missedCount", () => {
  it("counts the items missed at least once, across every group", () => {
    assert.equal(
      missedCount({
        due: entries(2, 1),
        learning: entries(0, 3),
        new: entries(0),
        solid: entries(1, 0),
      }),
      4,
    );
  });

  it("is 0 for a Wordbook with no misses", () => {
    assert.equal(
      missedCount({ due: [], learning: entries(0), new: [], solid: [] }),
      0,
    );
  });
});
