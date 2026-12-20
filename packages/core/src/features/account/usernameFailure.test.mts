/**
 * Unit tests for reading the username route's answer.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { usernameAnswerOf } from "./usernameFailure.ts";

describe("usernameAnswerOf", () => {
  it("is null once the username is saved", () => {
    assert.equal(usernameAnswerOf({ failure: null }), null);
  });

  it("is the reason a username wasn't saved", () => {
    assert.equal(usernameAnswerOf({ failure: "taken" }), "taken");
    assert.equal(usernameAnswerOf({ failure: "short" }), "short");
    assert.equal(usernameAnswerOf({ failure: "blocked" }), "blocked");
  });

  it("is failed for an answer it can't read", () => {
    assert.equal(usernameAnswerOf({ failure: "nope" }), "failed");
    assert.equal(usernameAnswerOf({}), "failed");
    assert.equal(usernameAnswerOf(null), "failed");
    assert.equal(usernameAnswerOf("taken"), "failed");
  });
});
