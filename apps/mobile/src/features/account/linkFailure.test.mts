/**
 * Unit tests for why a LINK on the account page didn't work.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { linkFailureOf } from "./linkFailure.ts";

describe("linkFailureOf", () => {
  it("is taken when the sign-in already has its own account", () => {
    assert.equal(linkFailureOf("SOCIAL_ACCOUNT_ALREADY_LINKED"), "taken");
  });

  it("is failed for any other refusal, or none given", () => {
    assert.equal(linkFailureOf("INVALID_TOKEN"), "failed");
    assert.equal(linkFailureOf(undefined), "failed");
  });
});
