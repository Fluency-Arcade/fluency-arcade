/**
 * Unit tests for reading an account's linked sign-in methods.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { canUnlink, linkedMethods, shownProviders } from "./providers.ts";

describe("linkedMethods", () => {
  it("keeps the offered providers, in the sign-in panel's order", () => {
    assert.deepEqual(linkedMethods(["apple", "google"]), ["google", "apple"]);
  });

  it("drops ids that aren't offered providers, like the retired GitHub and Discord", () => {
    assert.deepEqual(linkedMethods(["github", "discord", "google"]), [
      "google",
    ]);
  });

  it("lists the email and password method after the providers", () => {
    assert.deepEqual(linkedMethods(["credential", "apple"]), [
      "apple",
      "credential",
    ]);
  });

  it("lists a provider once, however many accounts it has", () => {
    assert.deepEqual(linkedMethods(["google", "google"]), ["google"]);
  });

  it("reads no accounts as no methods", () => {
    assert.deepEqual(linkedMethods([]), []);
  });
});

describe("canUnlink", () => {
  it("offers UNLINK on a linked method while another is linked", () => {
    assert.equal(canUnlink(["google", "apple"], "apple"), true);
  });

  it("never offers UNLINK on the only linked method", () => {
    assert.equal(canUnlink(["google"], "google"), false);
  });

  it("counts the email and password method as a way in", () => {
    assert.equal(canUnlink(["google", "credential"], "credential"), true);
    assert.equal(canUnlink(["credential"], "credential"), false);
  });

  it("offers no UNLINK on a method that isn't linked", () => {
    assert.equal(canUnlink(["google", "credential"], "apple"), false);
  });
});

describe("shownProviders", () => {
  it("shows Apple last once it is set up on the server", () => {
    assert.deepEqual(shownProviders(["apple", "google"]), ["google", "apple"]);
  });

  it("leaves Apple out when it isn't set up, so no button fails", () => {
    assert.deepEqual(shownProviders(["google"]), ["google"]);
  });

  it("shows Google even when no provider is set up", () => {
    assert.deepEqual(shownProviders([]), ["google"]);
  });
});
