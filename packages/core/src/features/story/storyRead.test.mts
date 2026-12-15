/**
 * Unit tests for the story read's check, the shape the mobile app reads
 * from `GET /api/packs/[packId]/story`.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { isStoryRead } from "./storyRead.ts";

describe("isStoryRead", () => {
  it("takes cleared scenes by difficulty and word notes", () => {
    assert.equal(
      isStoryRead({
        cleared: { cafe: "easy", station: "hard" },
        notes: { "ko-coffee": "A loanword." },
      }),
      true,
    );
    assert.equal(isStoryRead({ cleared: {}, notes: {} }), true);
  });

  it("refuses anything else", () => {
    for (const value of [
      null,
      "story",
      {},
      { cleared: {} },
      { notes: {} },
      { cleared: { cafe: "expert" }, notes: {} },
      { cleared: { cafe: 1 }, notes: {} },
      { cleared: {}, notes: { "ko-coffee": 2 } },
      { cleared: null, notes: {} },
      { cleared: [], notes: {} },
    ]) {
      assert.equal(isStoryRead(value), false, JSON.stringify(value));
    }
  });
});
