/**
 * Unit tests for study mode's NEW WORDS (#764) and MISSED (#925) sets.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { LanguagePack } from "../../packs/types.ts";
import { missedStudyIds, newWordIds } from "./studySets.ts";

const word = (id: string, tier: number, retired = false) => ({
  id,
  target: `t-${id}`,
  base: [`b-${id}`],
  tier,
  kind: "word",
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
  grammar: [{ id: "gr1", kind: "grammar", tier: 1 }],
  phrases: [{ id: "p1", kind: "phrase", target: "t-p1", base: ["b-p1"] }],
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

describe("missedStudyIds", () => {
  it("is each missed word and phrase once, in the order first missed", () => {
    assert.deepEqual(missedStudyIds(pack, ["c", "p1", "a", "c"]), [
      "c",
      "p1",
      "a",
    ]);
  });

  it("leaves out what a flashcard can't show: a grammar point, a Ticket office number, an unknown id", () => {
    assert.deepEqual(missedStudyIds(pack, ["gr1", "n-1545", "a", "zz"]), ["a"]);
  });

  it("keeps a retired word: it was just asked", () => {
    assert.deepEqual(missedStudyIds(pack, ["d"]), ["d"]);
  });
});
