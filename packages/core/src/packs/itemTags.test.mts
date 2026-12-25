/**
 * Unit tests for the word type every word item needs (#604) and the
 * grammar group every grammar item needs (#1204, ADR 0038): the schemas
 * take only the shared ids.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { grammarItemSchema, wordItemSchema } from "./schema.ts";

const word = {
  id: "물.water",
  kind: "word",
  target: "물",
  base: ["water"],
  tier: 1,
};
const grammar = {
  id: "grammar.object-particle",
  kind: "grammar",
  target: "을/를",
  base: "object particle",
  tier: 1,
};

describe("word type", () => {
  it("takes a shared word type", () => {
    assert.equal(
      wordItemSchema.parse({ ...word, wordType: "noun" }).wordType,
      "noun",
    );
  });

  it("can't be left out", () => {
    assert.equal(wordItemSchema.safeParse(word).success, false);
  });

  it("rejects an id that isn't a word type", () => {
    assert.equal(
      wordItemSchema.safeParse({ ...word, wordType: "adverb" }).success,
      false,
    );
  });
});

describe("grammar group", () => {
  it("takes a shared grammar group", () => {
    assert.equal(
      grammarItemSchema.parse({ ...grammar, group: "particles" }).group,
      "particles",
    );
  });

  it("is required", () => {
    assert.equal(grammarItemSchema.safeParse(grammar).success, false);
  });

  it("rejects an id that isn't a grammar group", () => {
    assert.equal(
      grammarItemSchema.safeParse({ ...grammar, group: "tenses" }).success,
      false,
    );
  });
});
