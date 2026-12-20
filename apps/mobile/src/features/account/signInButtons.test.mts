/**
 * Unit tests for the sign-in screen's buttons: which providers sign in
 * natively on each platform, and their order.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { signInButtons } from "./signInButtons.ts";

describe("signInButtons", () => {
  it("puts Apple's and Google's native sign-in first on iPhone", () => {
    assert.deepEqual(signInButtons("ios"), [
      { provider: "apple", native: true },
      { provider: "google", native: true },
      { provider: "github", native: false },
      { provider: "discord", native: false },
    ]);
  });

  it("keeps Apple in the browser sheet on Android, in its usual place", () => {
    assert.deepEqual(signInButtons("android"), [
      { provider: "google", native: true },
      { provider: "github", native: false },
      { provider: "discord", native: false },
      { provider: "apple", native: false },
    ]);
  });
});
