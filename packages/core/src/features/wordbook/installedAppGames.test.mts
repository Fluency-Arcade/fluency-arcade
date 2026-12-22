/**
 * Unit tests for the BY GAME rows the word stats route still sends for the
 * app builds already installed: one per game and direction, each with its
 * latest answers for their dot chart.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { Reason } from "../../game/types.ts";
import { installedAppGames } from "./installedAppGames.ts";
import type { StatsAnswer } from "./wordHistory.ts";

/** A round on day `day` of December, Word Strike to the target language unless said otherwise. */
const round = (
  day: number,
  outcome: Reason,
  more: Partial<StatsAnswer> = {},
): StatsAnswer => ({
  at: new Date(2026, 11, day),
  minigame: "word-strike",
  direction: "toTarget",
  outcome,
  answerMs: outcome === "correct" ? 2000 : null,
  ...more,
});

const gap = { minigame: "gap-guard", direction: null } as const;

describe("installedAppGames", () => {
  it("has one row per game and direction, most answers first, with all its counts", () => {
    const rows = installedAppGames([
      round(5, "correct", gap),
      round(4, "correct"),
      round(3, "wrong"),
      round(2, "correct"),
    ]);

    assert.deepEqual(
      rows.map(({ minigame, direction, right, total }) => ({
        minigame,
        direction,
        right,
        total,
      })),
      [
        { minigame: "word-strike", direction: "toTarget", right: 2, total: 3 },
        { minigame: "gap-guard", direction: null, right: 1, total: 1 },
      ],
    );
  });

  it("gives each row its own answers from the latest 20, oldest first, with their times", () => {
    const rows = installedAppGames([
      round(3, "correct", { ...gap, answerMs: 1500 }),
      round(2, "timeout"),
      round(1, "correct", { answerMs: 3200 }),
    ]);

    assert.deepEqual(rows.at(0)?.strip, [
      {
        at: new Date(2026, 11, 1),
        minigame: "word-strike",
        direction: "toTarget",
        outcome: "correct",
        answerMs: 3200,
      },
      {
        at: new Date(2026, 11, 2),
        minigame: "word-strike",
        direction: "toTarget",
        outcome: "timeout",
        answerMs: null,
      },
    ]);
    assert.deepEqual(
      rows.at(1)?.strip.map((s) => s.answerMs),
      [1500],
    );
  });

  it("keeps a row whose answers are all older than the latest 20, with an empty chart", () => {
    const rows = installedAppGames([
      ...Array.from({ length: 20 }, (_, i) => round(30 - i, "correct", gap)),
      round(1, "wrong"),
    ]);

    assert.equal(rows.at(1)?.minigame, "word-strike");
    assert.deepEqual(rows.at(1)?.strip, []);
    assert.equal(rows.at(1)?.total, 1);
  });

  it("marks the row that trips you up: 30 points or more under the best, both with 3 answers", () => {
    const rows = installedAppGames([
      round(9, "correct"),
      round(8, "correct"),
      round(7, "correct"),
      round(6, "wrong", gap),
      round(5, "wrong", gap),
      round(4, "correct", gap),
    ]);

    assert.deepEqual(
      rows.map((r) => [r.minigame, r.weak]),
      [
        ["word-strike", false],
        ["gap-guard", true],
      ],
    );
  });

  it("is empty with no rounds", () => {
    assert.deepEqual(installedAppGames([]), []);
  });
});
