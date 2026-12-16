/**
 * Unit tests for the app's daily challenge steps (#789): the learn screen,
 * then the quiz, and PLAY ALL's order.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { dailyStep, nextSaid } from "./dailySteps.ts";

describe("dailyStep", () => {
  it("opens on the learn screen when today's isn't done", () => {
    assert.equal(dailyStep({ doneToday: false }, 5, false), "learn");
  });

  it("is the quiz once START QUIZ is pressed", () => {
    assert.equal(dailyStep({ doneToday: false }, 5, true), "quiz");
  });

  it("goes back to the hub when today's was done on arrival", () => {
    assert.equal(dailyStep({ doneToday: true }, 5, false), "hub");
  });

  it("goes back to the hub when the pack has no set today", () => {
    assert.equal(dailyStep({ doneToday: false }, 0, false), "hub");
  });
});

describe("nextSaid", () => {
  it("says every item in order on PLAY ALL", () => {
    const said = [0];

    for (let i = nextSaid(0, 5, true); i != null; i = nextSaid(i, 5, true)) {
      said.push(i);
    }

    assert.deepEqual(said, [0, 1, 2, 3, 4]);
  });

  it("stops after the last item", () => {
    assert.equal(nextSaid(4, 5, true), null);
  });

  it("says one item alone from its speaker", () => {
    assert.equal(nextSaid(2, 5, false), null);
  });
});
