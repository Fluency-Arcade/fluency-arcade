/**
 * Unit tests for the Progress page's breakdown table (#605): one row per
 * game, difficulty, prompt kind or offered topic (#1003), always all of
 * them, each with its own series and this week's change.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { PromptKind, Reason } from "../../game/types.ts";
import type { LanguagePack } from "../../packs/types.ts";
import {
  breakdownRows,
  breakdownsOf,
  breakdownTopics,
  type GameAnswerRow,
} from "./breakdown.ts";

const NOW = new Date("2026-12-08T12:00:00Z");
const DAY = 86_400_000;

const row = (
  itemId: string,
  daysAgo: number,
  game = "word-strike",
  promptKind: PromptKind = "toTarget",
  outcome: Reason = "correct",
): GameAnswerRow => ({
  itemId,
  promptKind,
  outcome,
  answerMs: outcome === "timeout" ? null : 2000,
  at: new Date(NOW.getTime() - daysAgo * DAY),
  game,
});

/** Answers that make an item SOLID from 30 days ago on (as in progressSeries' tests). */
const solidBy30 = (itemId: string, game?: string, kind?: PromptKind) =>
  [60, 55, 30, 1].map((d) => row(itemId, d, game, kind));

const tiers: Record<string, number> = { a: 1, b: 2, c: 3, d: 1 };
const tierOf = (id: string) => tiers[id];
/** Item a is FOOD AND DRINK and TRAVEL AND TRANSPORT; b and the unplayed e are food. */
const topics = new Map([
  ["food", new Set(["a", "b", "e"])],
  ["travel", new Set(["a", "c"])],
  ["home", new Set(["f"])],
] as const);
const items = { tierOf, topics };

const rowsBy = (
  by: Parameters<typeof breakdownRows>[0],
  rows: GameAnswerRow[],
) => breakdownRows(by, rows, items, "4w", NOW);

describe("breakdownRows: GAME", () => {
  it("always has every game but Typing race, in order, an unplayed one with no series", () => {
    const rows = rowsBy("game", [
      row("a", 1),
      row("a", 1, "typing-race", "typing"),
    ]);

    assert.deepEqual(
      rows.map((r) => r.key),
      [
        "word-strike",
        "gap-guard",
        "multiple-choice",
        "listening",
        "sentence-building",
        "matching-pairs",
      ],
    );
    assert.notEqual(rows[0].series, null);
    assert.deepEqual(
      rows.slice(1).map((r) => r.series),
      [null, null, null, null, null],
    );
  });

  it("counts a SOLID item in every game it was played in, by its label from every game", () => {
    // One card answered in two games: SOLID only counting both.
    const rows = rowsBy("game", [
      row("a", 60),
      row("a", 55),
      row("a", 30, "multiple-choice"),
      row("a", 1, "multiple-choice"),
      ...solidBy30("b", "multiple-choice"),
      row("c", 2, "multiple-choice", "toTarget", "wrong"),
    ]);
    const strike = rows[0].series;
    const choice = rows[2].series;

    assert.equal(strike?.solid, 1);
    assert.equal(choice?.solid, 2);
    // Answers count only in their own game.
    assert.equal(strike.window.right, null);
    assert.equal(choice.window.right, 2 / 3);
  });

  it("counts an item in a game only from its first round there", () => {
    const rows = rowsBy("game", [
      ...solidBy30("a"),
      row("a", 3.5, "multiple-choice"),
    ]);
    const choice = rows[2].series;

    assert.deepEqual(
      choice?.points.map((p) => p.solid),
      [1, 1, 1, 1],
    );
    // Not in Multiple choice when the window began.
    assert.equal(choice.solidChange, 1);
    assert.equal(rows[0].series?.solidChange, 0);
  });
});

describe("breakdownRows: DIFFICULTY", () => {
  it("has EASY, NORMAL and HARD, each its tier's items, every game counted", () => {
    const rows = rowsBy("difficulty", [
      ...solidBy30("a"),
      ...solidBy30("d", "gap-guard", "gap"),
      row("b", 2, "listening", "toBase", "wrong"),
    ]);

    assert.deepEqual(
      rows.map((r) => r.key),
      ["easy", "normal", "hard"],
    );
    assert.equal(rows[0].series?.solid, 2);
    assert.equal(rows[1].series?.solid, 0);
    assert.equal(rows[1].series.window.right, 0);
    assert.equal(rows[2].series, null);
  });
});

describe("breakdownRows: PROMPT", () => {
  it("counts SOLID cards per prompt kind, Listening under target to base, both matching kinds as one", () => {
    const rows = rowsBy("prompt", [
      ...solidBy30("a", "listening", "toBase"),
      row("a", 2, "word-strike", "toTarget", "wrong"),
      ...solidBy30("b", "matching-pairs", "matchToTarget"),
      ...solidBy30("b", "matching-pairs", "matchToBase"),
      row("c", 1, "typing-race", "typing"),
    ]);

    assert.deepEqual(
      rows.map((r) => r.key),
      ["toBase", "toTarget", "gap", "matching"],
    );
    // Item a isn't SOLID, but its target to base card is.
    assert.equal(rows[0].series?.solid, 1);
    assert.equal(rows[1].series?.solid, 0);
    assert.equal(rows[1].series.window.right, 0);
    assert.equal(rows[2].series, null);
    assert.equal(rows[3].series?.solid, 2);
  });
});

describe("breakdownRows: this week", () => {
  it("gives the change in SOLID over 7 days and the share right in the last 7 days and the 7 before", () => {
    const [strike] = breakdownRows(
      "game",
      [
        // SOLID from 5 days ago on.
        ...[35, 30, 5].map((d) => row("a", d)),
        row("c", 10, "word-strike", "toTarget", "wrong"),
        row("d", 3),
      ],
      items,
      "all",
      NOW,
    );

    assert.deepEqual(strike.week, { solidChange: 1, right: 1, before: 0 });
  });

  it("has none in a row's first week", () => {
    const rows = rowsBy("game", [
      ...solidBy30("a"),
      row("b", 3, "gap-guard", "gap"),
    ]);

    assert.notEqual(rows[0].week, null);
    assert.equal(rows[1].week, null);
  });
});

describe("breakdownRows: TOPIC", () => {
  it("has a row per topic given, in order, out of the topic's words, a two-topic word in both", () => {
    const rows = rowsBy("topic", [
      ...solidBy30("a"),
      row("b", 2, "word-strike", "toTarget", "wrong"),
      ...solidBy30("d"),
    ]);

    assert.deepEqual(
      rows.map((r) => r.key),
      ["food", "travel", "home"],
    );
    // a is SOLID in both its topics; unplayed e counts in food's words.
    assert.equal(rows[0].series?.solid, 1);
    assert.equal(rows[0].words, 3);
    // In the last 4 weeks: a right a day ago, b wrong two days ago.
    assert.equal(rows[0].series.window.right, 0.5);
    assert.equal(rows[1].series?.solid, 1);
    assert.equal(rows[1].words, 2);
    // Nothing of home's played: NOT PLAYED YET.
    assert.equal(rows[2].series, null);
    assert.equal(rows[2].words, 1);
  });

  it("has no words count on other rows", () => {
    assert.equal(rowsBy("game", [row("a", 1)])[0].words, null);
  });
});

describe("breakdownTopics", () => {
  const word = (id: string, topics?: string[], retired?: boolean) => ({
    id,
    target: id,
    base: [id],
    tier: 1,
    ...(topics ? { topics } : {}),
    ...(retired ? { retired } : {}),
  });
  const many = (prefix: string, n: number, topics: string[]) =>
    Array.from({ length: n }, (_, i) => word(`${prefix}${String(i)}`, topics));
  const packOf = (words: ReturnType<typeof word>[]) =>
    ({ words, gaps: [], grammar: [], phrases: [] }) as unknown as LanguagePack;

  it("is the offered topics, in the topics' order, each with its askable words", () => {
    const pack = packOf([
      ...many("t", 20, ["travel"]),
      ...many("f", 19, ["food"]),
      word("both", ["food", "travel"]),
      word("old", ["travel"], true),
      ...many("h", 19, ["home"]),
      word("plain"),
    ]);
    const got = breakdownTopics(pack);

    assert.deepEqual([...got.keys()], ["food", "travel"]);
    assert.equal(got.get("food")?.size, 20);
    assert.equal(got.get("travel")?.size, 21);
    assert.equal(got.get("travel")?.has("old"), false);
  });

  it("offers TOPIC only when there are offered topics", () => {
    assert.deepEqual(breakdownsOf([]), ["game", "difficulty", "prompt"]);
    assert.deepEqual(breakdownsOf(["food"]), [
      "game",
      "difficulty",
      "prompt",
      "topic",
    ]);
  });
});
