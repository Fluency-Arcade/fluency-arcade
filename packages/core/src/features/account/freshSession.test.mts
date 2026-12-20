/**
 * Unit tests for why an account delete or a sign-in method's unlink failed,
 * as the delete dialog and the account page say it.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { freshSessionFailureOf } from "./freshSession.ts";

describe("freshSessionFailureOf", () => {
  it("asks for a fresh sign-in when Better Auth refuses a delete from a stale session", () => {
    // delete-user's own check (update-user.mjs).
    assert.equal(freshSessionFailureOf("SESSION_EXPIRED"), "signInAgain");
  });

  it("asks for a fresh sign-in when Better Auth refuses an unlink from a stale session", () => {
    // unlink-account's freshSessionMiddleware (session.mjs).
    assert.equal(freshSessionFailureOf("SESSION_NOT_FRESH"), "signInAgain");
  });

  it("reads any other error, or none, as a plain failure", () => {
    assert.equal(freshSessionFailureOf("FAILED_TO_DELETE_USER"), "failed");
    assert.equal(freshSessionFailureOf(undefined), "failed");
  });
});
