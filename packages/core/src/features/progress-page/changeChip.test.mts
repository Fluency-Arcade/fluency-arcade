/**
 * Unit tests for the Progress page's change chips (#1091): which way a
 * change points and whether it is good.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { changeChip } from "./changeChip.ts";

describe("changeChip", () => {
  it("is good going up when higher is better", () => {
    assert.deepEqual(changeChip(27, false), { dir: "up", tone: "good", n: 27 });
    assert.deepEqual(changeChip(-2, false), {
      dir: "down",
      tone: "bad",
      n: 2,
    });
  });

  it("is good going down when lower is better (SPEED and TOO SLOW)", () => {
    assert.deepEqual(changeChip(-0.3, true), {
      dir: "down",
      tone: "good",
      n: 0.3,
    });
    assert.deepEqual(changeChip(2, true), { dir: "up", tone: "bad", n: 2 });
  });

  it("is flat with no change", () => {
    assert.deepEqual(changeChip(0, true), { dir: "flat", tone: "flat", n: 0 });
  });
});
