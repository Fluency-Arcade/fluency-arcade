/**
 * Unit tests for the once-per-page speech unlock.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { createSpeechUnlock } from "./speechUnlock.ts";

describe("createSpeechUnlock", () => {
  it("speaks once per page, on the first gesture that can start speech", () => {
    let spoken = 0;
    const unlock = createSpeechUnlock(() => {
      spoken += 1;
    });

    assert.equal(unlock("pointerdown"), false);
    assert.equal(spoken, 0, "a touch's pointerdown isn't a gesture yet");

    assert.equal(unlock("pointerup"), true);
    assert.equal(spoken, 1);

    unlock("touchend");
    unlock("keydown");
    assert.equal(unlock("pointerup"), true);
    assert.equal(spoken, 1, "never again on this page");
  });
});
