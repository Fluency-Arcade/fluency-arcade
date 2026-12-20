/**
 * Unit tests for the app's first screen's choice between the language
 * step, the level check and the hub (#792).
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { asksPlayed, firstScreen } from "./firstScreen.ts";

/** A new account on the Korean pack, which has made-up words, with no game yet. */
const NEW = {
  packId: "ko-en",
  levelCheck: null,
  played: false,
} as const;

describe("firstScreen", () => {
  it("is the language step until a language is chosen", () => {
    assert.equal(firstScreen({ ...NEW, packId: null }), "language");
  });

  it("is the level check for an account with no game yet", () => {
    assert.equal(firstScreen(NEW), "check");
  });

  it("is the hub once this device has had the check", () => {
    assert.equal(firstScreen({ ...NEW, levelCheck: "done" }), "hub");
  });

  it("is the hub for an account that has played", () => {
    assert.equal(firstScreen({ ...NEW, played: true }), "hub");
  });

  it("is the hub on a pack with no made-up words", () => {
    assert.equal(firstScreen({ ...NEW, packId: "en-ko" }), "hub");
  });

  it("waits while it asks whether the account has played", () => {
    assert.equal(firstScreen({ ...NEW, played: "loading" }), "loading");
  });

  it("is the hub when asking fails, never forcing the check", () => {
    assert.equal(firstScreen({ ...NEW, played: "failed" }), "hub");
  });
});

describe("asksPlayed", () => {
  it("asks only when the answer could show the check", () => {
    assert.equal(asksPlayed(NEW), true);
    assert.equal(asksPlayed({ ...NEW, packId: null }), false);
    assert.equal(asksPlayed({ ...NEW, levelCheck: "done" }), false);
    assert.equal(asksPlayed({ ...NEW, packId: "en-ko" }), false);
  });
});
