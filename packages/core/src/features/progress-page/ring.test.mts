/**
 * Unit tests for the Progress page's rings (#1091, round 73 B): a share as
 * an arc over 40 segments, in both apps.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { firstWeekDay, ringCircles, slowPips } from "./ring.ts";

describe("ringCircles", () => {
  it("draws a 100px ring's arc over its share, 2px short of the end", () => {
    // Stroke 13px, so the circle's middle is (100 - 13) / 2 - 1 = 42.5 from the centre.
    const [outer] = ringCircles(100, 0.13, [0.5]);
    const c = 2 * Math.PI * 42.5;

    assert.equal(outer.r, 42.5);
    assert.equal(outer.width, 13);
    assert.equal(outer.arc, `${String(c / 2 - 2)} ${String(c)}`);
  });

  it("cuts the track into 40 segments with 1.5px gaps", () => {
    const [outer] = ringCircles(100, 0.13, [0.5]);
    const c = 2 * Math.PI * 42.5;

    assert.equal(outer.ticks, `1.5 ${String(c / 40 - 1.5)}`);
  });

  it("draws no arc for nothing, a missing share or below zero, and stops at a full ring", () => {
    const arc = (share: number | null) =>
      ringCircles(100, 0.13, [share])[0]?.arc;
    const c = 2 * Math.PI * 42.5;

    assert.deepEqual([arc(0), arc(null), arc(-0.2)], [null, null, null]);
    assert.equal(arc(1.4)?.split(" ")[0], String(c - 2));
  });

  it("puts each next share on a ring inside the last, 2px apart", () => {
    const [outer, inner] = ringCircles(100, 0.1, [0.3, 0.1]);

    assert.equal(outer.r, 44);
    assert.equal(inner.r, 32);
    assert.equal(inner.width, 10);
  });

  it("keeps a small ring's stroke at least 6px", () => {
    assert.equal(ringCircles(40, 0.1, [0.5])[0]?.width, 6);
  });
});

describe("slowPips", () => {
  it("lights one of five pips for every 4 points too slow, rounded", () => {
    assert.deepEqual(
      [0, 1, 2, 4, 8, 9, 20, 64].map(slowPips),
      [0, 0, 1, 1, 2, 2, 5, 5],
    );
  });
});

describe("firstWeekDay", () => {
  const since = new Date("2026-12-18T09:00:00Z");

  it("counts the first day as day 1", () => {
    assert.equal(firstWeekDay(since, new Date("2026-12-18T20:00:00Z")), 1);
  });

  it("counts whole days since the first round", () => {
    assert.equal(firstWeekDay(since, new Date("2026-12-20T10:00:00Z")), 3);
  });

  it("is 0 before the first round", () => {
    assert.equal(firstWeekDay(null, new Date("2026-12-20T10:00:00Z")), 0);
  });

  it("never passes day 7", () => {
    assert.equal(firstWeekDay(since, new Date("2026-12-30T10:00:00Z")), 7);
  });
});
