/**
 * Unit tests for the Progress page's plots (#596, #606): what each trend
 * chart draws from a series, with the same words in both apps.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  type PlotCopy,
  rightPlot,
  slowPlot,
  solidPlot,
  speedPlot,
  trendPlot,
} from "./chartPlots.ts";
import type { ProgressSeries } from "./progressSeries.ts";

/** A translator that shows the key and its values, so the tests read which message each part uses. */
const t: PlotCopy = (key, values = {}) =>
  `${key}(${Object.values(values).join(",")})`;

const NOW = new Date("2026-12-08T12:00:00Z");
const DAY = 86_400_000;

const point = (daysAgo: number, p: Partial<ProgressSeries["points"][0]>) => ({
  end: new Date(NOW.getTime() - daysAgo * DAY),
  solid: 0,
  right: null,
  speedMs: null,
  tooSlow: null,
  ...p,
});

const series = (
  points: ProgressSeries["points"],
  more: Partial<ProgressSeries> = {},
): ProgressSeries => ({
  since: new Date("2026-10-02T09:00:00Z"),
  firstWeek: false,
  points,
  solid: points.at(-1)?.solid ?? 0,
  solidChange: null,
  window: { right: null, speedMs: null, tooSlow: null },
  before: null,
  ...more,
});

const FRAME = { xStart: "A", xEnd: "B" };

describe("solidPlot", () => {
  it("scales the bars from 0 to the highest count", () => {
    const plot = solidPlot(
      series([
        point(2, { solid: 0 }),
        point(1, { solid: 2 }),
        point(0, { solid: 4 }),
      ]),
      FRAME,
      "per",
      t,
    );

    assert.deepEqual(plot.heights, [0, 0.5, 1]);
    assert.equal(plot.yTop, "progressPage.count(4)");
    assert.equal(plot.yBot, "progressPage.count(0)");
    assert.equal(plot.from, "progressPage.count(0)");
    assert.equal(plot.to, "progressPage.count(4)");
    assert.equal(plot.xStart, "A");
  });
});

describe("rightPlot", () => {
  it("starts the axis 10 points under the lowest share, from the first point answered", () => {
    const plot = rightPlot(
      series([
        point(2, {}),
        point(1, { right: 0.6 }),
        point(0, { right: 0.8 }),
      ]),
      FRAME,
      "per",
      t,
    );

    assert.deepEqual(plot.heights, [0, 0.2, 0.6]);
    assert.equal(plot.yBot, "progressPage.percent(50)");
    assert.equal(plot.yTop, "progressPage.percent(100)");
    assert.equal(plot.from, "progressPage.percent(60)");
    assert.equal(plot.to, "progressPage.percent(80)");
  });
});

describe("slowPlot", () => {
  it("draws the share too slow as bars up to the next 10 points, from the first share answered to the last", () => {
    const plot = slowPlot(
      series([
        point(2, {}),
        point(1, { tooSlow: 0.04 }),
        point(0, { tooSlow: 0.08 }),
      ]),
      FRAME,
      "per",
      t,
    );

    assert.deepEqual(plot.heights, [0, 0.4, 0.8]);
    assert.equal(plot.from, "progressPage.percent(4)");
    assert.equal(plot.to, "progressPage.percent(8)");
    assert.equal(
      plot.aria,
      "progressPage.slow.aria(per,progressPage.percent(4),progressPage.percent(8))",
    );
  });
});

describe("speedPlot", () => {
  it("draws seconds as bars and the share too slow as squares on the right axis", () => {
    const plot = speedPlot(
      series([
        point(1, { speedMs: 1500, tooSlow: 0.1 }),
        point(0, { speedMs: 3000, tooSlow: 0.2 }),
      ]),
      FRAME,
      "per",
      t,
    );

    assert.deepEqual(plot.heights, [0.5, 1]);
    assert.deepEqual(plot.marks, [0.5, 1]);
    assert.equal(plot.yTop, "progressPage.axisSeconds(3)");
    assert.deepEqual(plot.y2, [
      "progressPage.percent(20)",
      "progressPage.percent(0)",
    ]);
    assert.equal(plot.to, "progressPage.seconds(3)");
  });
});

describe("trendPlot", () => {
  it("waits in the account's first week", () => {
    assert.equal(
      trendPlot(
        "4w",
        series([], { firstWeek: true }),
        "per",
        solidPlot,
        t,
        "en",
      ),
      "firstWeek",
    );
  });

  it("dates the first point and names the newest end", () => {
    const plot = trendPlot(
      "4w",
      series([point(27, { solid: 1 }), point(0, { solid: 1 })]),
      "per",
      solidPlot,
      t,
      "en",
    );

    assert.notEqual(plot, "firstWeek");
    assert.equal(plot !== "firstWeek" && plot.xStart, "NOV 11");
    assert.equal(plot !== "firstWeek" && plot.xEnd, "progressPage.now.4w()");
  });

  it("starts ALL TIME at the first game's month", () => {
    const plot = trendPlot(
      "all",
      series([point(60, { solid: 1 }), point(0, { solid: 1 })]),
      "per",
      solidPlot,
      t,
      "en",
    );

    assert.equal(plot !== "firstWeek" && plot.xStart, "OCT");
  });
});
