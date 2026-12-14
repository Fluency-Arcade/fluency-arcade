/**
 * Unit tests for the prompt kinds a duel of each minigame asks.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { isKindOf, isPromptKind, keepsHistory, promptKindsOf } from "./ids.ts";

describe("promptKindsOf", () => {
  it("asks Word Strike's one direction only", () => {
    assert.deepEqual(promptKindsOf("word-strike", "toBase"), ["toBase"]);
    assert.deepEqual(promptKindsOf("word-strike", "toTarget"), ["toTarget"]);
  });

  it("asks every kind a minigame with no direction of its own may ask", () => {
    assert.deepEqual(promptKindsOf("multiple-choice", "toBase"), [
      "toTarget",
      "toBase",
    ]);
    assert.deepEqual(promptKindsOf("matching-pairs", "toTarget"), [
      "matchToTarget",
      "matchToBase",
    ]);
    assert.deepEqual(promptKindsOf("sentence-building", "toTarget"), ["gap"]);
    assert.deepEqual(promptKindsOf("listening", "toTarget"), ["toBase"]);
  });

  it("asks Listening's text's kind: words target to base, sentences gaps", () => {
    assert.deepEqual(promptKindsOf("listening", "toTarget", "words"), [
      "toBase",
    ]);
    assert.deepEqual(promptKindsOf("listening", "toTarget", "sentences"), [
      "gap",
    ]);
  });
});

describe("isKindOf", () => {
  it("keeps Listening's sentence rounds under gap, and its words under target to base", () => {
    assert.equal(isKindOf("listening", null, "gap"), true);
    assert.equal(isKindOf("listening", null, "toBase"), true);
    assert.equal(isKindOf("listening", null, "toTarget"), false);
  });
});

describe("isPromptKind", () => {
  it("accepts every prompt kind and nothing else", () => {
    for (const kind of [
      "toTarget",
      "toBase",
      "gap",
      "matchToTarget",
      "matchToBase",
      "typing",
    ]) {
      assert.equal(isPromptKind(kind), true);
    }

    for (const value of ["shouting", "", null, 3, ["gap"]]) {
      assert.equal(isPromptKind(value), false);
    }
  });
});

describe("keepsHistory", () => {
  it("keeps every minigame's rounds in word history but Numbers'", () => {
    assert.equal(keepsHistory("listening"), true);
    assert.equal(keepsHistory("typing-race"), true);
    assert.equal(keepsHistory("numbers"), false);
  });
});
