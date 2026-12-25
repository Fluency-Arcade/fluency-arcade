/**
 * Unit tests for the made-up word checks `pnpm check:packs` runs on a pack's
 * `madeUp.json` (the level check's fake tiles, #769).
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { madeUpProblems } from "./madeUp.ts";
import type { Item } from "./types.ts";

const ITEMS: Item[] = [
  {
    id: "눈.snow",
    kind: "word",
    wordType: "noun",
    target: "눈",
    base: ["snow"],
    tier: 1,
  },
  {
    id: "자동차",
    kind: "word",
    wordType: "noun",
    target: "자동차",
    targetAlt: ["차"],
    base: ["car"],
    tier: 1,
  },
  {
    id: "을/를",
    kind: "grammar",
    target: "을/를",
    base: "object",
    tier: 1,
    group: "particles",
  },
];

/** Thirty made-up words that are none of the items. */
const THIRTY = Array.from({ length: 30 }, (_, i) => `뭉${String(i)}`);

describe("madeUpProblems", () => {
  it("passes thirty different words that are no item's target", () => {
    assert.deepEqual(madeUpProblems(THIRTY, ITEMS), []);
  });

  it("flags a made-up word that is an item's target or other spelling", () => {
    assert.deepEqual(madeUpProblems([...THIRTY, "눈", "차", "을/를"], ITEMS), [
      'madeUp.json "눈": is the target of 눈.snow',
      'madeUp.json "차": is the target of 자동차',
      'madeUp.json "을/를": is the target of 을/를',
    ]);
  });

  it("flags a word listed twice", () => {
    assert.deepEqual(madeUpProblems([...THIRTY, "뭉0"], ITEMS), [
      'madeUp.json "뭉0": listed twice',
    ]);
  });

  it("flags fewer than thirty words", () => {
    assert.deepEqual(madeUpProblems(THIRTY.slice(1), ITEMS), [
      "madeUp.json: 29 words, at least 30 needed",
    ]);
  });
});
