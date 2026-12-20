/**
 * Unit tests for what the Wordbook's search and filters read from an item.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { LanguagePack } from "../../packs/types.ts";
import { itemFacts } from "./itemFacts.ts";

const pack = {
  words: [
    {
      kind: "word",
      id: "gato",
      target: "gato",
      base: ["cat"],
      tier: 1,
      topics: ["home"],
    },
    { kind: "word", id: "sol", target: "sol", base: ["sun"], tier: 2 },
  ],
  grammar: [{ kind: "grammar", id: "ser", target: "ser", base: "be", tier: 1 }],
  phrases: [
    { kind: "phrase", id: "hola", target: "hola", base: ["hello"], tier: 1 },
  ],
} as unknown as LanguagePack;
const facts = itemFacts(pack);

describe("itemFacts", () => {
  it("gives a word its topics", () => {
    assert.deepEqual(facts("gato")?.topics, ["home"]);
  });

  it("gives an untagged word, a phrase and grammar no topics", () => {
    assert.deepEqual(facts("sol")?.topics, []);
    assert.deepEqual(facts("hola")?.topics, []);
    assert.deepEqual(facts("ser")?.topics, []);
  });

  it("knows no item the pack doesn't have", () => {
    assert.equal(facts("gone"), undefined);
  });
});
