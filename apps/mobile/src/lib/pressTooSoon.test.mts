/**
 * Unit tests for ignoring a double tap's second press on the step it
 * has just brought up.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { pressTooSoon } from "./pressTooSoon.ts";

describe("pressTooSoon", () => {
  it("ignores a press a double tap's time after its step appeared", () => {
    assert.equal(pressTooSoon(1000, 1000), true);
    assert.equal(pressTooSoon(1000, 1299), true);
  });

  it("takes a press once that time has passed", () => {
    assert.equal(pressTooSoon(1000, 1300), false);
    assert.equal(pressTooSoon(1000, 5000), false);
  });

  it("ignores a press before its step has appeared", () => {
    assert.equal(pressTooSoon(null, 1000), true);
  });
});
