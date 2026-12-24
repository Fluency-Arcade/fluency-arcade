/**
 * Unit tests for each arcade game's ANSWER BY steps (#839).
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { answerBy, answerBySteps } from "./answerBy.ts";

describe("answerBySteps", () => {
  it("offers TYPE and PICK in Wordbies, and keeps Avalanche run typing only", () => {
    assert.deepEqual(answerBySteps("wordbies"), ["type", "pick"]);
    assert.deepEqual(answerBySteps("typing-race"), ["type"]);
  });
});

describe("answerBy", () => {
  it("is the remembered way where the game offers it, else TYPE", () => {
    assert.equal(answerBy("wordbies", "pick"), "pick");
    assert.equal(answerBy("wordbies", "build"), "type");
    assert.equal(answerBy("wordbies", null), "type");
    assert.equal(answerBy("typing-race", "pick"), "type");
  });
});
