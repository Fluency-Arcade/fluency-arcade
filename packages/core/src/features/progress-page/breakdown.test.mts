/**
 * Unit tests for the Progress page's breakdown table (#605): one row per
 * skill (#604), game, difficulty, prompt kind, offered topic (#1003) or offered grammar
 * point (#1032), always all of them, each with its own series and this
 * week's change.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { offeredGrammar } from "../../game/minigames/shared/grammarGaps.ts";
import type { PromptKind, Reason } from "../../game/types.ts";
import { askableWords, loadPack } from "../../packs/index.ts";
import type { LanguagePack } from "../../packs/types.ts";
import {
  breakdownRows,
  breakdownSkills,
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
  answerBy: null,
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
/** Offered grammar points, in their order: g2 before g1. */
const grammar = ["g2", "g1", "g3"];
/** Words a, b and the unplayed e are nouns, c a verb, d another word; g2 and g1 are particles, g3 a sentence pattern, listed out of order. */
const skills = new Map([
  ["noun", new Set(["a", "b", "e"])],
  ["verb", new Set(["c"])],
  ["adjective", new Set<string>()],
  ["other", new Set(["d"])],
  ["patterns", new Set(["g3"])],
  ["particles", new Set(["g2", "g1"])],
] as const);
const items = { tierOf, topics, grammar, skills };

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

  it("works out each row from its own words' rounds alone: other items' rounds change neither its figures nor its cost", () => {
    const mine = [60, 30, 10, 1].flatMap((d) => [
      row("a", d),
      row("b", d, "word-strike", "toTarget", d === 10 ? "wrong" : "correct"),
      row("c", d),
    ]);
    // 2,000 items in no topic, 20 rounds each over the last 40 days.
    const others = Array.from({ length: 2000 }, (_, i) =>
      Array.from({ length: 20 }, (_, d) => row(`w${String(i)}`, 2 * d + 1)),
    ).flat();
    const alone = rowsBy("topic", mine);
    const start = performance.now();
    const among = rowsBy("topic", [...mine, ...others]);
    const took = performance.now() - start;

    assert.deepEqual(among, alone);
    // Replaying every item's cards per row took seconds here; a row's own rounds take milliseconds.
    assert.ok(took < 300, `took ${String(Math.round(took))}ms`);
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

  it("offers SKILL first and never GAME, TOPIC only when there are offered topics, and GRAMMAR only when there are offered grammar points", () => {
    const none = { topics: [], grammar: [], groups: [] };

    assert.deepEqual(breakdownsOf(none), ["skill", "difficulty", "prompt"]);
    assert.deepEqual(breakdownsOf({ ...none, topics: ["food"] }), [
      "skill",
      "difficulty",
      "prompt",
      "topic",
    ]);
    assert.deepEqual(breakdownsOf({ ...none, grammar: ["g1"] }), [
      "skill",
      "difficulty",
      "prompt",
      "grammar",
    ]);
    assert.deepEqual(
      breakdownsOf({
        topics: ["food"],
        grammar: ["g1"],
        groups: ["particles"],
      }),
      ["skill", "difficulty", "prompt", "topic", "grammar"],
    );
  });
});

describe("breakdownRows: GRAMMAR", () => {
  it("has a row per offered grammar point, in the order given, and only those", () => {
    const rows = rowsBy("grammar", [
      row("g1", 2, "gap-guard", "gap"),
      row("x", 2, "gap-guard", "gap"),
    ]);

    assert.deepEqual(
      rows.map((r) => r.key),
      ["g2", "g1", "g3"],
    );
  });

  it("counts the point's rounds from every game and prompt kind but Typing race", () => {
    const [, g1] = rowsBy("grammar", [
      row("g1", 3, "gap-guard", "gap"),
      row("g1", 3, "sentence-building", "gap", "wrong"),
      row("g1", 2, "listening", "gap"),
      row("g1", 2, "flashcards", "toBase", "wrong"),
      row("g1", 1, "typing-race", "typing", "wrong"),
      row("g2", 1, "gap-guard", "gap", "wrong"),
    ]);

    assert.equal(g1.series?.window.right, 0.5);
  });

  it("reads NOT PLAYED YET for a point never answered, with no label", () => {
    const rows = rowsBy("grammar", [row("g1", 2, "gap-guard", "gap")]);

    assert.equal(rows[0].series, null);
    assert.equal(rows[0].label, null);
    assert.equal(rows[2].series, null);
  });

  it("gives the point's label now, and the one it had a week ago when different", () => {
    const rows = rowsBy("grammar", [
      // g2: SOLID a week ago and now.
      row("g2", 60, "gap-guard", "gap"),
      row("g2", 55, "gap-guard", "gap"),
      row("g2", 30, "gap-guard", "gap"),
      row("g2", 1, "gap-guard", "gap"),
      // g1: answered once 8 days ago, so NEW a week ago; twice since.
      row("g1", 8, "gap-guard", "gap"),
      row("g1", 3, "gap-guard", "gap"),
      row("g1", 2, "gap-guard", "gap"),
    ]);

    assert.equal(rows[0].label?.now, "solid");
    assert.equal(rows[0].label.was, null);
    assert.equal(rows[1].label?.was, "new");
    assert.notEqual(rows[1].label.now, "new");
  });

  it("works out each row from its own rounds alone: other items' rounds change neither its figures nor its cost", () => {
    const mine = [30, 20, 9, 3, 1].flatMap((d) => [
      row("g1", d, "gap-guard", "gap"),
      row("g2", d, "gap-guard", "gap", d === 3 ? "wrong" : "correct"),
    ]);
    // 2,000 other items, 20 rounds each over the last 40 days.
    const others = Array.from({ length: 2000 }, (_, i) =>
      Array.from({ length: 20 }, (_, d) => row(`w${String(i)}`, 2 * d + 1)),
    ).flat();
    const alone = rowsBy("grammar", mine);
    const start = performance.now();
    const among = rowsBy("grammar", [...mine, ...others]);
    const took = performance.now() - start;

    assert.deepEqual(among, alone);
    // Replaying every item's cards per row took seconds here; a row's own rounds take milliseconds.
    assert.ok(took < 300, `took ${String(Math.round(took))}ms`);
  });

  it("has no label on other rows", () => {
    assert.equal(rowsBy("game", [row("a", 1)])[0].label, null);
  });
});

describe("breakdownRows: SKILL", () => {
  it("has the word types, LISTENING and SENTENCE ORDER, then the grammar groups given, in the groups' order", () => {
    assert.deepEqual(
      rowsBy("skill", []).map((r) => r.key),
      [
        "noun",
        "verb",
        "adjective",
        "other",
        "listening",
        "sentence-order",
        "particles",
        "patterns",
      ],
    );
  });

  it("has only the six fixed rows in a pack with no grammar", () => {
    const rows = breakdownRows(
      "skill",
      [row("a", 1)],
      {
        ...items,
        skills: new Map([...skills].filter(([k]) => !k.startsWith("p"))),
      },
      "4w",
      NOW,
    );

    assert.deepEqual(
      rows.map((r) => r.key),
      ["noun", "verb", "adjective", "other", "listening", "sentence-order"],
    );
  });

  it("counts a word row's words in any game, out of all its words, played or not", () => {
    const rows = rowsBy("skill", [
      ...solidBy30("a", "gap-guard"),
      row("b", 2, "listening", "toTarget", "wrong"),
      row("e", 1, "typing-race", "typing"),
    ]);
    const nouns = rows[0];

    assert.equal(nouns.series?.solid, 1);
    assert.equal(nouns.words, 3);
    // a right a day ago, b wrong two days ago; Typing race isn't counted.
    assert.equal(nouns.series.window.right, 0.5);
    // Nothing of the verbs played: NOT PLAYED YET, still out of its words.
    assert.equal(rows[1].series, null);
    assert.equal(rows[1].words, 1);
  });

  it("counts a grammar row's offered points, out of all of them, with no label", () => {
    const rows = rowsBy("skill", [...solidBy30("g1"), row("g9", 1)]);
    const particles = rows[6];

    assert.equal(particles.series?.solid, 1);
    assert.equal(particles.words, 2);
    assert.equal(particles.label, null);
    assert.equal(rows[7].series, null);
  });

  it("counts LISTENING and SENTENCE ORDER exactly as Dance-off's and Sentence building's game rows, SOLID a plain count", () => {
    const played = [
      ...solidBy30("a", "listening"),
      row("a", 70, "word-strike"),
      row("c", 3, "listening", "toTarget", "wrong"),
      ...solidBy30("g1", "sentence-building", "gap"),
      row("g2", 20, "gap-guard", "gap"),
    ];
    const games = rowsBy("game", played);
    const rows = rowsBy("skill", played);
    const game = (key: string) => games.find((r) => r.key === key)?.series;

    assert.deepEqual(rows[4].series, game("listening"));
    assert.deepEqual(rows[5].series, game("sentence-building"));
    assert.notEqual(rows[4].series, null);
    assert.equal(rows[4].words, null);
    assert.equal(rows[5].words, null);
  });

  it("counts a noun heard in Dance-off under both NOUNS and LISTENING", () => {
    const rows = rowsBy("skill", solidBy30("a", "listening"));

    assert.equal(rows[0].series?.solid, 1);
    assert.equal(rows[4].series?.solid, 1);
  });

  it("works out a word row from its own words' rounds alone: other items' rounds change neither its figures nor its cost", () => {
    const mine = [60, 30, 10, 1].flatMap((d) => [row("a", d), row("c", d)]);
    const others = Array.from({ length: 2000 }, (_, i) =>
      Array.from({ length: 20 }, (_, d) => row(`w${String(i)}`, 2 * d + 1)),
    ).flat();
    const only = (rows: GameAnswerRow[]) =>
      rowsBy("skill", rows).filter((r) => r.words !== null);
    const alone = only(mine);
    const start = performance.now();
    const among = only([...mine, ...others]);
    const took = performance.now() - start;

    assert.deepEqual(among, alone);
    assert.ok(took < 300, `took ${String(Math.round(took))}ms`);
  });
});

describe("breakdownSkills", () => {
  it("has each word type's askable words and each group of the offered grammar points, a group with none left out", async () => {
    const pack = await loadPack("ko-en");
    const got = breakdownSkills(pack);
    const nouns = askableWords(pack).filter((w) => w.wordType === "noun");

    assert.deepEqual(
      [...got.keys()],
      [
        "noun",
        "verb",
        "adjective",
        "other",
        "particles",
        "verb-forms",
        "counters",
        "patterns",
      ],
    );
    assert.equal(got.get("noun")?.size, nouns.length);
    assert.deepEqual(
      [...(got.get("counters") ?? [])].sort(),
      offeredGrammar(pack)
        .filter((g) => g.group === "counters")
        .map((g) => g.id)
        .sort(),
    );
  });

  it("has ARTICLES AND ENDINGS but no particles or counters in Polish, and no grammar groups in English", async () => {
    const pl = [...breakdownSkills(await loadPack("pl-en")).keys()];
    const en = [...breakdownSkills(await loadPack("en-ko")).keys()];

    assert.ok(pl.includes("noun-forms"));
    assert.ok(!pl.includes("particles") && !pl.includes("counters"));
    assert.deepEqual(en, ["noun", "verb", "adjective", "other"]);
  });
});
