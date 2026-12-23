/**
 * Unit tests for each arcade game's ANSWER BY steps (#839).
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { answerBy, answerBySteps } from "./answerBy.ts";

describe("answerBySteps", () => {
  it("offers TYPE and PICK in Wordbies and Dance-off's words, BUILD only for Dance-off's sentences", () => {
    assert.deepEqual(answerBySteps("wordbies", "words"), ["type", "pick"]);
    assert.deepEqual(answerBySteps("listening", "words"), ["type", "pick"]);
    assert.deepEqual(answerBySteps("listening", "sentences"), [
      "type",
      "pick",
      "build",
    ]);
  });

  it("keeps Avalanche run typing only", () => {
    assert.deepEqual(answerBySteps("typing-race", "words"), ["type"]);
    assert.deepEqual(answerBySteps("typing-race", "sentences"), ["type"]);
  });
});

describe("answerBy", () => {
  it("is the remembered way where the game offers it, else TYPE", () => {
    assert.equal(answerBy("listening", "sentences", "build"), "build");
    assert.equal(answerBy("listening", "words", "build"), "type");
    assert.equal(answerBy("wordbies", "words", "pick"), "pick");
    assert.equal(answerBy("wordbies", "words", null), "type");
    assert.equal(answerBy("typing-race", "words", "pick"), "type");
  });
});
