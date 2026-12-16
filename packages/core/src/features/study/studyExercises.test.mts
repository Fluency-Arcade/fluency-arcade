/**
 * Unit tests for study exercises (#786): a study deck dealt into a drill's
 * practice duel, and Flashcards when a drill has too few words.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { LanguagePack } from "../../packs/types.ts";
import { drillPractice, playedExercise } from "./studyExercises.ts";

const word = (id: string, retired = false) => ({
  id,
  target: `t-${id}`,
  base: [`b-${id}`],
  tier: 1,
  ...(retired ? { retired } : {}),
});
const pack = {
  meta: { id: "xx", target: { code: "xx" }, base: { code: "en" } },
  matching: {},
  words: ["a", "b", "c", "d", "e", "f"]
    .map((id) => word(id))
    .concat(word("r", true)),
  gaps: [{ id: "g1", tests: "a", tier: 1 }],
  grammar: [],
  phrases: [],
} as unknown as LanguagePack;

describe("drillPractice", () => {
  it("hands Word Strike the dealt words, asked in the study direction", () => {
    assert.deepEqual(
      drillPractice("word-strike", pack, ["e", "a", "c", "b", "d"], "toBase"),
      { kind: "toBase", itemIds: ["e", "a", "c", "b", "d"] },
    );
  });

  it("falls back to Flashcards under 5 words it can ask", () => {
    // A retired word and a gap sentence can't be asked by a word drill.
    assert.equal(
      drillPractice(
        "matching-pairs",
        pack,
        ["a", "b", "c", "r", "g1"],
        "toBase",
      ),
      null,
    );
  });

  it("plays Multiple choice and Matching pairs as their own practice duels, with no direction", () => {
    const dealt = ["a", "b", "c", "d", "e", "r"];

    assert.deepEqual(drillPractice("multiple-choice", pack, dealt, "toBase"), {
      kind: "multiple-choice",
      itemIds: ["a", "b", "c", "d", "e"],
    });
    assert.equal(
      drillPractice("matching-pairs", pack, dealt, "toTarget")?.kind,
      "matching-pairs",
    );
  });

  it("is null for Flashcards, study mode's own session", () => {
    assert.equal(
      drillPractice("flashcards", pack, ["a", "b", "c", "d", "e"], "toBase"),
      null,
    );
  });
});

describe("playedExercise", () => {
  it("is the deck's chosen drill when it deals 5 words or more", () => {
    assert.equal(playedExercise("word-strike", 5), "word-strike");
  });

  it("is Flashcards while the deck deals fewer than 5", () => {
    assert.equal(playedExercise("matching-pairs", 4), "flashcards");
  });

  it("keeps the chosen drill while the deck's size isn't known", () => {
    assert.equal(playedExercise("multiple-choice", null), "multiple-choice");
  });
});
