/**
 * Unit tests for the come-back times on the rating buttons (#764).
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { comeBackIn } from "./comeBack.ts";

const MIN = 60_000;
const DAY = 24 * 60 * MIN;

describe("comeBackIn", () => {
  it("says under 10 minutes for a card back within them", () => {
    assert.deepEqual(comeBackIn(MIN), { unit: "soon" });
    assert.deepEqual(comeBackIn(9 * MIN), { unit: "soon" });
  });

  it("counts minutes, then hours, then days, months and years", () => {
    assert.deepEqual(comeBackIn(10 * MIN), { unit: "minutes", n: 10 });
    assert.deepEqual(comeBackIn(3 * 60 * MIN), { unit: "hours", n: 3 });
    assert.deepEqual(comeBackIn(DAY), { unit: "days", n: 1 });
    assert.deepEqual(comeBackIn(4.4 * DAY), { unit: "days", n: 4 });
    assert.deepEqual(comeBackIn(70 * DAY), { unit: "months", n: 2 });
    assert.deepEqual(comeBackIn(800 * DAY), { unit: "years", n: 2 });
  });
});
