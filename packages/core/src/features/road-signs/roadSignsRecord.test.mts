/**
 * Unit tests for a Road signs run as word history keeps it (#1318).
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { askableWords, loadPack } from "../../packs/index.ts";
import {
  initialRoadSigns,
  type RoadSignsAction,
  roadSignsReducer,
} from "./roadSigns.ts";
import { roadSignsRecord } from "./roadSignsRecord.ts";
import { signRound } from "./signRounds.ts";

const ko = await loadPack("ko-en");
const [a, b, c] = askableWords(ko)
  .slice(0, 3)
  .map((w) => signRound(ko, w, null));
const wrongOf = (options: string[] | undefined, right: string) =>
  options?.find((o) => o !== right) ?? "";

// HARD: two signs up from 1000, answers from 5000; then a round timed out.
const actions: RoadSignsAction[] = [
  { type: "countdown" },
  { type: "tick" },
  { type: "tick" },
  { type: "tick" },
  { type: "go", signs: [a, b], difficulty: "hard", at: 1000 },
  { type: "passed", at: 3000 },
  { type: "passed", at: 5000 },
  { type: "pick", option: a.reveal.text, at: 6200.4 },
  { type: "answerNext", at: 7000 },
  { type: "pick", option: wrongOf(b.options, b.reveal.text), at: 9500 },
  { type: "deal", signs: [c, a], at: 11_000 },
  { type: "passed", at: 13_000 },
  { type: "passed", at: 15_000 },
  { type: "resolve", loser: "you", reason: "timeout", at: 21_000 },
];
const state = actions.reduce(roadSignsReducer, initialRoadSigns(a, 0));
const record = roadSignsRecord("run-1", "ko-en", state, 22_000);

describe("roadSignsRecord", () => {
  it("keeps the run as a solo Word Strike duel, target to base, answered by PICK, with no score of its own", () => {
    assert.equal(record.id, "run-1");
    assert.equal(record.packId, "ko-en");
    assert.equal(record.minigameId, "word-strike");
    assert.equal(record.mode, "solo");
    assert.equal(record.direction, "toBase");
    assert.equal(record.answerBy, "pick");
    assert.equal(record.score, 0);
    assert.equal(record.stageReached, 1);
    assert.equal(record.durationMs, 21_000);
  });

  it("keeps each sign as an answer on its word: what was picked, and the time from when its answers showed", () => {
    assert.deepEqual(record.rounds, [
      {
        itemId: a.itemId,
        promptId: a.promptId,
        promptKind: "toBase",
        outcome: "correct",
        given: a.reveal.text,
        // Counted from 5000, when the answers showed, not from the sign.
        answerMs: 1200,
        stage: 1,
        atMs: 5200,
      },
      {
        itemId: b.itemId,
        promptId: b.promptId,
        promptKind: "toBase",
        outcome: "wrong",
        given: wrongOf(b.options, b.reveal.text),
        answerMs: 2500,
        stage: 1,
        atMs: 8500,
      },
      {
        itemId: c.itemId,
        promptId: c.promptId,
        promptKind: "toBase",
        outcome: "timeout",
        given: null,
        answerMs: null,
        stage: 1,
        atMs: 20_000,
      },
    ]);
  });
});
