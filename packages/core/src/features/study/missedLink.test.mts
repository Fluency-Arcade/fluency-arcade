/**
 * Unit tests for STUDY MISSED's address (#925): a game over's misses as
 * `/study/session?missed=&from=`, and study mode reading them back.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { STUDY } from "../../config/game.ts";
import { missedOfParams, studyMissedHref } from "./missedLink.ts";

const paramsOf = (href: string) =>
  Object.fromEntries(new URL(href, "http://x").searchParams);

describe("studyMissedHref", () => {
  it("names the game by its address slug, not its id", () => {
    assert.equal(
      studyMissedHref(["word.dog", "word.cat"], "typing-race"),
      "/study/session?missed=word.dog%2Cword.cat&from=avalanche-run",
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

describe("studyMissedHref and missedOfParams", () => {
  it("round-trip item ids with characters an address escapes", () => {
    const itemIds = ["word.a&b", "phrase.x=y", "w.ü"];
    const href = studyMissedHref(itemIds, "typing-race");

    assert.deepEqual(missedOfParams(paramsOf(href)), {
      itemIds,
      from: "typing-race",
    });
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

  it("keeps at most STUDY.missedMax items, the first ones", () => {
    const many = Array.from(
      { length: STUDY.missedMax + 50 },
      (_, i) => `w${String(i)}`,
    );
    const read = missedOfParams({ missed: many.join(","), from: "wordbies" });

    assert.deepEqual(read?.itemIds, many.slice(0, STUDY.missedMax));
  });

  it("skips empty items between commas", () => {
    assert.deepEqual(missedOfParams({ missed: "a,,b,", from: "daily" }), {
      itemIds: ["a", "b"],
      from: "daily",
    });
  });
});
