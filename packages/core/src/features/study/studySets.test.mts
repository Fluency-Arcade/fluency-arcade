/**
 * Unit tests for study mode's NEW WORDS set (#764).
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { LanguagePack } from "../../packs/types.ts";
import { newWordIds } from "./studySets.ts";

const word = (id: string, tier: number, retired = false) => ({
  id,
  target: `t-${id}`,
  base: [`b-${id}`],
  tier,
  ...(retired ? { retired } : {}),
});
const pack = {
  meta: { id: "xx", target: { code: "xx" }, base: { code: "en" } },
  matching: {},
  words: [
    word("a", 1),
    word("b", 2),
    word("c", 3),
    word("d", 1, true),
    word("e", 1),
  ],
  gaps: [{ id: "g1", tests: "a", tier: 1 }],
  grammar: [],
  phrases: [],
} as unknown as LanguagePack;

describe("newWordIds", () => {
  it("is the askable words up to the difficulty's tiers that were never answered", () => {
    assert.deepEqual(newWordIds(pack, new Set(["e"]), "normal"), ["a", "b"]);
  });

  it("takes every tier at HARD and the first at EASY", () => {
    assert.deepEqual(newWordIds(pack, new Set(), "hard"), ["a", "b", "c", "e"]);
    assert.deepEqual(newWordIds(pack, new Set(), "easy"), ["a", "e"]);
  });
});
