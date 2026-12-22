/**
 * Unit tests for reading the breakdown route's JSON in the mobile app
 * (#1055): the web's `readBreakdown` rows, their days back as dates.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { RowKey } from "./breakdown.ts";
import { breakdownFromJson } from "./breakdownJson.ts";

const KEYS: RowKey[] = [
  { by: "game", key: "word-strike" },
  { by: "game", key: "gap-guard" },
];
const figures = { right: 0.75, speedMs: 2100, tooSlow: 0.05 };
const series = {
  since: "2026-11-02T09:00:00.000Z",
  firstWeek: false,
  points: [{ end: "2026-12-08T12:00:00.000Z", solid: 5, ...figures }],
  solid: 5,
  solidChange: 1,
  window: figures,
  before: null,
};
const played = {
  by: "game",
  key: "word-strike",
  series,
  week: { solidChange: 2, right: 0.8, before: 0.6 },
  words: null,
  label: null,
};
const unplayed = {
  by: "game",
  key: "gap-guard",
  series: null,
  week: null,
  words: null,
  label: null,
};

describe("breakdownFromJson", () => {
  it("reads every row in order, a played one's days as dates", () => {
    const rows = breakdownFromJson([played, unplayed], KEYS);

    assert.ok(rows);
    assert.deepEqual(
      rows.map((r) => [r.by, r.key, r.series?.solid ?? null]),
      [
        ["game", "word-strike", 5],
        ["game", "gap-guard", null],
      ],
    );
    assert.deepEqual(rows[0]?.series?.since, new Date("2026-11-02T09:00:00Z"));
    assert.deepEqual(
      rows[0]?.series?.points[0]?.end,
      new Date("2026-12-08T12:00:00Z"),
    );
    assert.deepEqual(rows[0]?.week, {
      solidChange: 2,
      right: 0.8,
      before: 0.6,
    });
    assert.equal(rows[1]?.series, null);
  });

  it("reads a week with no answers to compare, its shares null", () => {
    const rows = breakdownFromJson(
      [
        { ...played, week: { solidChange: 0, right: null, before: null } },
        unplayed,
      ],
      KEYS,
    );

    assert.deepEqual(rows?.[0]?.week, {
      solidChange: 0,
      right: null,
      before: null,
    });
  });

  it("reads a topic row's words and a grammar row's labels", () => {
    const topic = breakdownFromJson(
      [{ ...played, by: "topic", key: "food", words: 44 }],
      [{ by: "topic", key: "food" }],
    );
    const grammar = breakdownFromJson(
      [
        {
          ...played,
          by: "grammar",
          key: "g1",
          label: { now: "solid", was: "learning" },
        },
      ],
      [{ by: "grammar", key: "g1" }],
    );

    assert.equal(topic?.[0]?.words, 44);
    assert.deepEqual(grammar?.[0]?.label, { now: "solid", was: "learning" });
  });

  it("reads the rows in the app's order, whatever the server's", () => {
    const rows = breakdownFromJson([unplayed, played], KEYS);

    assert.deepEqual(
      rows?.map((r) => [r.key, r.series === null]),
      [
        ["word-strike", false],
        ["gap-guard", true],
      ],
    );
  });

  it("leaves out rows the app doesn't know, so a server with a new row still reads", () => {
    const rows = breakdownFromJson(
      [
        played,
        { ...unplayed, key: "ticket-office" },
        { ...unplayed, by: "difficulty", key: "easy" },
        "a row from later",
        unplayed,
      ],
      KEYS,
    );

    assert.deepEqual(
      rows?.map((r) => r.key),
      ["word-strike", "gap-guard"],
    );
  });

  it("reads a row the server no longer sends as never played", () => {
    const rows = breakdownFromJson([played], KEYS);

    assert.deepEqual(rows?.[1], {
      by: "game",
      key: "gap-guard",
      series: null,
      week: null,
      words: null,
      label: null,
    });
  });

  it("doesn't read a broken answer", () => {
    assert.equal(breakdownFromJson(null, KEYS), null);
    assert.equal(
      breakdownFromJson([{ ...played, series: { solid: 1 } }, unplayed], KEYS),
      null,
    );
    assert.equal(
      breakdownFromJson(
        [
          { ...played, week: { solidChange: null, right: 1, before: 1 } },
          unplayed,
        ],
        KEYS,
      ),
      null,
    );
    assert.equal(
      breakdownFromJson([{ ...played, words: "44" }, unplayed], KEYS),
      null,
    );
    assert.equal(
      breakdownFromJson(
        [{ ...played, label: { now: "great", was: null } }, unplayed],
        KEYS,
      ),
      null,
    );
  });
});
