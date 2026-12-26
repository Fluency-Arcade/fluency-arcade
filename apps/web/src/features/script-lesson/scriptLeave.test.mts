/**
 * Unit tests for where the script lesson's BACK, SKIP and last button go.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { scriptLeave } from "./scriptLeave.ts";

describe("scriptLeave", () => {
  it("goes to the hub from the first level check, and for an unknown value", () => {
    assert.equal(scriptLeave(undefined), "/");
    assert.equal(scriptLeave("elsewhere"), "/");
    assert.equal(scriptLeave(["lessons", "retake"]), "/");
  });

  it("goes to the ARCADE page from a retake", () => {
    assert.equal(scriptLeave("retake"), "/arcade");
  });

  it("goes back to LESSONS when opened from its tile", () => {
    assert.equal(scriptLeave("lessons"), "/study/lessons");
  });
});
