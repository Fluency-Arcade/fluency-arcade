/**
 * Unit tests for a Red pen run as word history keeps it (#1308).
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { Round } from "../../game/types.ts";
import { loadPack } from "../../packs/index.ts";
import { redPenRecord } from "./redPenRecord.ts";
import { ALL_GOOD, buildPenRound, redPenGaps } from "./redPenRounds.ts";
import {
  initialRedPen,
  type RedPenAction,
  redPenReducer,
} from "./redPenRun.ts";

const ko = await loadPack("ko-en");
const gap = redPenGaps(ko)[0];
const [wrongOption] = gap.options.filter((o) => o !== gap.answer);
const wrong: Round = buildPenRound(ko, gap, {
  filling: wrongOption,
  mode: "normal",
});
const right: Round = buildPenRound(ko, gap, {
  filling: gap.answer,
  mode: "normal",
});
const index = wrong.pen?.wrong?.index ?? -1;

const actions: RedPenAction[] = [
  { type: "countdown" },
  { type: "tick" },
  { type: "tick" },
  { type: "tick" },
  { type: "start", round: wrong, at: 1000 },
  { type: "tap", index, at: 3000.4 },
  { type: "next", round: right, at: 4000 },
  { type: "tap", index: 0, at: 6000 },
  { type: "next", round: wrong, at: 8000 },
  { type: "allGood", at: 9000 },
  { type: "next", round: wrong, at: 10_000 },
  { type: "resolve", loser: "you", reason: "timeout", at: 24_000 },
];
const state = actions.reduce(redPenReducer, initialRedPen(wrong, 0));
const record = redPenRecord("run-1", "ko-en", state, 25_000);

describe("redPenRecord", () => {
  it("keeps the run as a solo Gap Guard duel answered by PICK, with no score of its own", () => {
    assert.equal(record.id, "run-1");
    assert.equal(record.packId, "ko-en");
    assert.equal(record.minigameId, "gap-guard");
    assert.equal(record.mode, "solo");
    assert.equal(record.direction, null);
    assert.equal(record.answerBy, "pick");
    assert.equal(record.score, 0);
    assert.equal(record.stageReached, 1);
    assert.equal(record.durationMs, 24_000);
  });

  it("keeps each round as a gap answer on the item the sentence tests, the gap's id as its prompt", () => {
    assert.equal(record.rounds.length, 4);

    for (const round of record.rounds) {
      assert.equal(round.itemId, gap.tests);
      assert.equal(round.promptId, gap.id);
      assert.equal(round.promptKind, "gap");
    }
  });

  it("keeps right, wrong and too slow, and what the player gave: the tapped tile's text or ALL GOOD", () => {
    assert.deepEqual(
      record.rounds.map((r) => [r.outcome, r.given, r.answerMs]),
      [
        ["correct", wrong.pen?.tiles[index], 2000],
        ["wrong", right.pen?.tiles[0], 2000],
        ["wrong", ALL_GOOD, 1000],
        ["timeout", null, null],
      ],
    );
  });
});
