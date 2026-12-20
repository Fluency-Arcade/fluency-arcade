/**
 * Unit tests for the word stats page's speed lanes (#647): a range's time
 * slots, each game's typical speed per slot, and the lanes' bounds.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { Reason } from "../../game/types.ts";
import {
  laneOf,
  LANES,
  speedSlots,
  wordLanes,
  wordSpeed,
} from "./speedLanes.ts";
import type { LoggedRound } from "./wordHistory.ts";

const DAY = 86_400_000;
const NOW = new Date("2026-12-19T12:00:00Z");
const daysAgo = (n: number) => new Date(NOW.getTime() - n * DAY);

/** A round `ago` days before NOW, Word Strike to the target language unless said otherwise. */
const round = (
  ago: number,
  outcome: Reason,
  more: Partial<LoggedRound> = {},
): LoggedRound => ({
  at: daysAgo(ago),
  minigame: "word-strike",
  direction: "toTarget",
  kind: "toTarget",
  outcome,
  answerMs: outcome === "correct" ? 2000 : null,
  given: null,
  ...more,
});

describe("speedSlots", () => {
  it("splits 7 DAYS into a slot a day, from 6 days ago", () => {
    assert.deepEqual(speedSlots("7d", daysAgo(100), NOW), {
      count: 7,
      slotMs: DAY,
      from: daysAgo(7),
      firstDay: daysAgo(6),
    });
  });

  it("splits 30 DAYS into 10 slots of 3 days", () => {
    const slots = speedSlots("30d", daysAgo(100), NOW);

    assert.equal(slots.count, 10);
    assert.equal(slots.slotMs, 3 * DAY);
    assert.deepEqual(slots.firstDay, daysAgo(29));
  });

  it("splits ALL TIME into weeks back to the first answer", () => {
    assert.equal(speedSlots("all", daysAgo(20), NOW).count, 3);
    assert.deepEqual(speedSlots("all", daysAgo(20), NOW).firstDay, daysAgo(20));
  });

  it("gives ALL TIME one week for a word first answered today", () => {
    assert.equal(speedSlots("all", NOW, NOW).count, 1);
  });
});

describe("wordSpeed", () => {
  const strike = (ago: number, outcome: Reason, answerMs?: number) =>
    round(ago, outcome, answerMs === undefined ? {} : { answerMs });
  const pairs = (ago: number, outcome: Reason, answerMs?: number) =>
    round(ago, outcome, {
      minigame: "matching-pairs",
      direction: "toBase",
      ...(answerMs === undefined ? {} : { answerMs }),
    });

  it("gives each slot the median of its right answers, oldest slot first", () => {
    const { games } = wordSpeed(
      [
        strike(0.2, "correct", 1500),
        strike(0.5, "correct", 2500),
        strike(0.6, "correct", 4000),
        strike(3.5, "correct", 3000),
      ],
      "7d",
      NOW,
    );

    assert.deepEqual(
      games[0]?.slots.map((s) => s.typicalMs),
      [null, null, null, 3000, null, null, 2500],
    );
  });

  it("counts the misses in each slot and skips their times", () => {
    const { games } = wordSpeed(
      [
        strike(0.1, "wrong"),
        strike(0.2, "timeout"),
        strike(0.3, "correct", 1800),
      ],
      "7d",
      NOW,
    );

    assert.deepEqual(games[0]?.slots.at(-1), { typicalMs: 1800, misses: 2 });
  });

  it("leaves answers before the range out of the counts and the typical speed", () => {
    const { games } = wordSpeed(
      [
        strike(1, "correct", 1200),
        strike(2, "wrong"),
        strike(10, "correct", 3800),
        strike(12, "wrong"),
      ],
      "7d",
      NOW,
    );

    assert.deepEqual(
      {
        right: games[0]?.right,
        total: games[0]?.total,
        typicalMs: games[0]?.typicalMs,
      },
      { right: 1, total: 2, typicalMs: 1200 },
    );
  });

  it("keeps a game with no answers in the range, empty", () => {
    const { games } = wordSpeed(
      [
        strike(1, "correct"),
        pairs(20, "correct"),
        pairs(21, "correct"),
        pairs(22, "wrong"),
      ],
      "7d",
      NOW,
    );
    const quiet = games.find((g) => g.minigame === "matching-pairs");

    assert.deepEqual(
      {
        right: quiet?.right,
        total: quiet?.total,
        typicalMs: quiet?.typicalMs,
        points: quiet?.slots.filter((s) => s.typicalMs !== null).length,
      },
      { right: 0, total: 0, typicalMs: null, points: 0 },
    );
  });

  it("orders the games by all their answers, so the range never reorders them", () => {
    const { games } = wordSpeed(
      [strike(1, "correct"), pairs(20, "correct"), pairs(21, "correct")],
      "7d",
      NOW,
    );

    assert.deepEqual(
      games.map((g) => g.minigame),
      ["matching-pairs", "word-strike"],
    );
  });

  it("marks the game that trips the player up in the range", () => {
    const { games } = wordSpeed(
      [
        strike(1, "wrong"),
        strike(1, "wrong"),
        strike(1, "correct"),
        pairs(1, "correct"),
        pairs(1, "correct"),
        pairs(1, "correct"),
      ],
      "30d",
      NOW,
    );

    assert.deepEqual(
      games.map((g) => [g.minigame, g.weak]),
      [
        ["word-strike", true],
        ["matching-pairs", false],
      ],
    );
  });

  it("reaches back to the word's first answer in ALL TIME", () => {
    const { slots, games } = wordSpeed(
      [strike(1, "correct"), strike(40, "correct", 3500)],
      "all",
      NOW,
    );

    assert.equal(slots.count, 6);
    assert.equal(games[0]?.slots.at(0)?.typicalMs, 3500);
  });
});

describe("wordLanes", () => {
  it("gives an opened row ALL TIME's games, first day and answer span", () => {
    const rounds = [
      round(1, "wrong"),
      round(12, "correct", { minigame: "gap-guard", direction: null }),
      round(40, "correct", { answerMs: 3500 }),
    ];
    const { slots, games } = wordSpeed(rounds, "all", NOW);

    assert.deepEqual(wordLanes(rounds, NOW), {
      at: NOW,
      firstDay: slots.firstDay,
      firstAt: daysAgo(40),
      lastAt: daysAgo(1),
      games,
    });
  });
});

describe("lanes", () => {
  it("puts FAST under 2s, OK from 2s to 3s and SLOW over 3s", () => {
    assert.deepEqual([1999, 2000, 3000, 3001].map(laneOf), [
      "fast",
      "ok",
      "ok",
      "slow",
    ]);
  });

  it("splits the chart from 1s to 4s into three even lanes, slowest on top", () => {
    assert.deepEqual(LANES, [
      { lane: "slow", from: 2 / 3, to: 1 },
      { lane: "ok", from: 1 / 3, to: 2 / 3 },
      { lane: "fast", from: 0, to: 1 / 3 },
    ]);
  });
});
