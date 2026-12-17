/**
 * Unit tests for STUDY MISSED's address (#925): a game over's misses as
 * `/study?missed=&from=`, and study mode reading them back.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { missedOfParams, studyMissedHref } from "./missedLink.ts";

const paramsOf = (href: string) =>
  Object.fromEntries(new URL(href, "http://x").searchParams);

describe("studyMissedHref", () => {
  it("names the game by its address slug, not its id", () => {
    assert.equal(
      studyMissedHref(["word.dog", "word.cat"], "typing-race"),
      "/study?missed=word.dog%2Cword.cat&from=avalanche-run",
    );
  });

  it("reads back as the same items and game", () => {
    for (const from of ["wordbies", "listening", "daily"] as const) {
      const href = studyMissedHref(["a", "b"], from);

      assert.deepEqual(missedOfParams(paramsOf(href)), {
        itemIds: ["a", "b"],
        from,
      });
    }
  });
});

describe("missedOfParams", () => {
  it("is null without missed items or a known game", () => {
    assert.equal(missedOfParams({}), null);
    assert.equal(missedOfParams({ missed: "", from: "wordbies" }), null);
    assert.equal(missedOfParams({ missed: "a", from: "pong" }), null);
    assert.equal(missedOfParams({ missed: "a" }), null);
  });

  it("ignores a repeated parameter", () => {
    assert.equal(missedOfParams({ missed: ["a", "b"], from: "daily" }), null);
  });

  it("keeps at most MISSED_MAX items", () => {
    const many = Array.from({ length: 150 }, (_, i) => `w${String(i)}`);
    const read = missedOfParams({ missed: many.join(","), from: "wordbies" });

    assert.equal(read?.itemIds.length, 100);
  });
});
