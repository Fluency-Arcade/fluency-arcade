/**
 * Unit tests for how the Progress page reads its figures out (round 73,
 * option B), on the web and in the mobile app alike.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { percentText, pointText, secondsText } from "./figureText.ts";

/** A translator that shows the key and its values. */
const t = (key: string, values?: Record<string, number>) =>
  values ? `${key} ${JSON.stringify(values)}` : key;

describe("percentText", () => {
  it("reads a share as whole points", () => {
    assert.equal(percentText(t, 0.814), 'progressPage.percent {"n":81}');
  });

  it("is the dash with no answers", () => {
    assert.equal(percentText(t, null), "progressPage.none");
  });
});

describe("secondsText", () => {
  it("reads an average time in seconds", () => {
    assert.equal(secondsText(t, 2340), 'progressPage.seconds {"n":2.3}');
  });

  it("is the dash with no right answers", () => {
    assert.equal(secondsText(t, null), "progressPage.none");
  });
});

describe("pointText", () => {
  it("reads a point's four figures", () => {
    assert.deepEqual(
      pointText(t, { solid: 12, right: 0.5, speedMs: 1000, tooSlow: null }),
      {
        solid: 'progressPage.count {"n":12}',
        right: 'progressPage.percent {"n":50}',
        speed: 'progressPage.seconds {"n":1}',
        slow: "progressPage.none",
      },
    );
  });
});
