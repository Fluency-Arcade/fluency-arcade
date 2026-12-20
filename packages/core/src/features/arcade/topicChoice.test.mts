/**
 * Unit tests for what the TOPIC row shows and plays (#1005): WORDS and
 * SENTENCES each keep their own stored choice, and the row always shows
 * what plays.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { LanguagePack } from "../../packs/types.ts";
import { topicChoice } from "./topicChoice.ts";

const many = <T,>(n: number, make: (i: number) => T) =>
  Array.from({ length: n }, (_, i) => make(i));

/** 20 food words, 20 gap sentences about food testing `grammar.past`, and 5 testing `grammar.topic`. */
const pack = {
  meta: { id: "xx", target: { code: "xx" }, base: { code: "en" } },
  matching: {},
  words: many(20, (i) => ({
    id: `w${String(i)}`,
    target: `t${String(i)}`,
    base: [`b${String(i)}`],
    tier: 1,
    topics: ["food"],
  })),
  gaps: [
    ...many(20, (i) => ({
      id: `food${String(i)}`,
      kind: "gap",
      tests: "grammar.past",
      sentence: "s ___",
      translation: `tr${String(i)}`,
      answer: "a",
      options: ["a", "b", "c"],
      topics: ["food"],
    })),
    ...many(5, (i) => ({
      id: `topic${String(i)}`,
      kind: "gap",
      tests: "grammar.topic",
      sentence: "s ___",
      translation: `tt${String(i)}`,
      answer: "a",
      options: ["a", "b", "c"],
    })),
  ],
  grammar: [
    { id: "grammar.past", kind: "grammar", target: "p", base: "past", tier: 2 },
    {
      id: "grammar.topic",
      kind: "grammar",
      target: "t",
      base: "topic",
      tier: 1,
    },
  ],
  phrases: [],
} as unknown as LanguagePack;

describe("topicChoice", () => {
  it("plays and shows a stored topic the text offers", () => {
    assert.deepEqual(topicChoice(pack, "words", "food"), {
      value: "food",
      topic: "food",
    });
    assert.deepEqual(topicChoice(pack, "sentences", "food"), {
      value: "food",
      topic: "food",
    });
  });

  it("plays and shows a stored grammar point under SENTENCES only", () => {
    assert.deepEqual(topicChoice(pack, "sentences", "grammar.topic"), {
      value: "grammar.topic",
      grammar: "grammar.topic",
    });
    assert.deepEqual(topicChoice(pack, "words", "grammar.topic"), {
      value: "all",
    });
  });

  it("shows ALL under SENTENCES when ALL is stored there, whatever WORDS keeps (each text its own choice)", () => {
    // WORDS keeps FOOD AND DRINK; SENTENCES left a grammar point for ALL.
    const stored = { words: "food", sentences: "all" };

    assert.deepEqual(topicChoice(pack, "sentences", stored.sentences), {
      value: "all",
    });
    assert.deepEqual(topicChoice(pack, "words", stored.words), {
      value: "food",
      topic: "food",
    });
  });

  it("shows and plays ALL for a stored choice the pack doesn't offer", () => {
    for (const stored of ["all", "travel", "grammar.elsewhere", ""]) {
      assert.deepEqual(topicChoice(pack, "sentences", stored), {
        value: "all",
      });
    }
  });
});
