/**
 * Unit tests for the duel record the server accepts (ADR 0008): how its
 * answers were given (#1210) may be sent, null or left out by an older app.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { duelSchema } from "./duelSchema.ts";

const record = {
  id: "5b0c8f7e-3c1a-4d2b-9f6e-1a2b3c4d5e6f",
  packId: "es-en",
  minigameId: "word-strike",
  direction: "toTarget",
  mode: "solo",
  score: 10,
  stageReached: 1,
  durationMs: 5000,
  rounds: [
    {
      itemId: "gato.cat",
      promptId: "gato.cat.toTarget",
      promptKind: "toTarget",
      outcome: "correct",
      given: "gato",
      answerMs: 1200,
      stage: 1,
      atMs: 1500,
    },
  ],
};

const accepts = (answerBy: unknown) =>
  duelSchema.safeParse({ ...record, answerBy }).success;

describe("duelSchema's answerBy", () => {
  it("accepts typed, picked and built", () => {
    assert.deepEqual(["type", "pick", "build"].map(accepts), [
      true,
      true,
      true,
    ]);
  });

  it("accepts null, and a record from an app that doesn't send it", () => {
    assert.equal(accepts(null), true);
    assert.equal(duelSchema.safeParse(record).success, true);
  });

  it("refuses a value that isn't one of ANSWER BY's", () => {
    assert.equal(accepts("speak"), false);
    assert.equal(accepts(1), false);
  });
});
