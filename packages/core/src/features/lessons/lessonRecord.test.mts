/**
 * Unit tests for a word lesson's duel record (#1299): how an account's drill
 * answers go into its word history.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { HISTORY_LIMITS } from "../../config/game.ts";
import { isKindOf } from "../../game/minigames/shared/ids.ts";
import type { WordItem } from "../../packs/types.ts";
import { answerFits, ratingFits } from "../study/flashcards.ts";
import { FIRST_STEP, type LessonState, wordLesson } from "./lessonDrill.ts";
import { lessonRecordOf } from "./lessonRecord.ts";

const word = (id: string): WordItem => ({
  kind: "word",
  wordType: "noun",
  id,
  target: `palabra ${id}`,
  base: [`meaning of ${id}`, `other meaning of ${id}`],
  tier: 1,
});

const WORDS = ["a", "b", "c", "d", "e"].map(word);
const ID = "3b241101-e2bb-4255-8caf-4136c566a962";

/**
 * A drill played to its end from START at 1,000: each round shows 1 s after
 * the last pick and is picked `answerMs` later, wrong in the rounds `misses`
 * lists (0-based, as played).
 */
function played(misses: number[] = [], answerMs = 500): LessonState {
  let at = 1_000;
  let state = wordLesson(WORDS, FIRST_STEP, { type: "start", seed: "s", at });

  for (let i = 0; state.step === "drill"; i += 1) {
    const round = state.rounds[state.round];
    const wrong = round.options.find((o) => o !== round.word);

    assert.ok(wrong);
    at += answerMs;
    state = wordLesson(WORDS, state, {
      type: "pick",
      wordId: misses.includes(i) ? wrong.id : round.word.id,
      at,
    });
    at += 1_000;
    state = wordLesson(WORDS, state, { type: "next", at });
  }

  return state;
}

describe("a lesson's duel record", () => {
  it("is a solo duel of picked answers with no direction, score or stage", () => {
    const record = lessonRecordOf(ID, "es-en", played());

    assert.ok(record);
    assert.deepEqual(
      { ...record, rounds: record.rounds.length },
      {
        id: ID,
        packId: "es-en",
        minigameId: "multiple-choice",
        direction: null,
        mode: "solo",
        answerBy: "pick",
        score: 0,
        stageReached: 1,
        // Ten rounds of 0.5 s, nine waits of 1 s between them.
        durationMs: 14_000,
        rounds: 10,
      },
    );
  });

  it("keeps rounds 1 to 5 target to base and 6 to 10 base to target, each on its word", () => {
    const state = played();
    const record = lessonRecordOf(ID, "es-en", state);

    assert.ok(record && state.step === "done");
    assert.deepEqual(
      record.rounds.map((r) => r.promptKind),
      [
        ...Array<string>(5).fill("toBase"),
        ...Array<string>(5).fill("toTarget"),
      ],
    );
    assert.deepEqual(
      record.rounds.map((r) => [r.itemId, r.promptId]),
      state.rounds.map((r) => [r.word.id, r.word.id]),
    );
  });

  it("keeps a right pick as the meaning or the word picked, with its real time", () => {
    const state = played();
    const record = lessonRecordOf(ID, "es-en", state);

    assert.ok(record && state.step === "done");

    const first = state.rounds[0].word.id;
    const sixth = state.rounds[5].word.id;

    assert.deepEqual(record.rounds[0], {
      itemId: first,
      promptId: first,
      promptKind: "toBase",
      outcome: "correct",
      given: `meaning of ${first}`,
      answerMs: 500,
      stage: 1,
      atMs: 500,
    });
    assert.deepEqual(record.rounds[5], {
      itemId: sixth,
      promptId: sixth,
      promptKind: "toTarget",
      outcome: "correct",
      given: `palabra ${sixth}`,
      answerMs: 500,
      stage: 1,
      atMs: 8_000,
    });
  });

  it("keeps a wrong pick as wrong with what was picked, and the round that came back as one more answer", () => {
    const state = played([0, 10]);
    const record = lessonRecordOf(ID, "es-en", state);

    assert.ok(record && state.step === "done");
    assert.equal(record.rounds.length, 11);

    const [missed] = state.rounds;
    const picked = missed.options.find((o) => o !== missed.word);

    assert.equal(record.rounds[0].outcome, "wrong");
    assert.equal(record.rounds[0].given, `meaning of ${picked?.id ?? ""}`);
    assert.equal(record.rounds[10].itemId, missed.word.id);
    assert.equal(record.rounds[10].promptKind, "toBase");
    assert.equal(record.rounds[10].outcome, "wrong");
  });

  it("is one the server's checks pass: every round a kind Multiple choice asks, answered and timed, unrated", () => {
    const record = lessonRecordOf(ID, "es-en", played([3]));

    assert.ok(record);

    for (const r of record.rounds) {
      assert.ok(isKindOf(record.minigameId, record.direction, r.promptKind));
      assert.ok(answerFits(record.minigameId, r));
      assert.ok(ratingFits(record.minigameId, r));
      assert.ok(r.atMs <= record.durationMs);
      assert.ok(r.stage <= record.stageReached);
    }
  });

  it("is none before the drill's first answer", () => {
    assert.equal(lessonRecordOf(ID, "es-en", FIRST_STEP), null);
    assert.equal(
      lessonRecordOf(
        ID,
        "es-en",
        wordLesson(WORDS, FIRST_STEP, { type: "start", seed: "s", at: 0 }),
      ),
      null,
    );
  });
});

describe("a round left open", () => {
  it("is kept at its real time up to the longest the server takes", () => {
    const record = lessonRecordOf(
      ID,
      "es-en",
      played([], HISTORY_LIMITS.maxAnswerMs),
    );

    assert.equal(record?.rounds[0].answerMs, HISTORY_LIMITS.maxAnswerMs);
  });

  it("is cut to that longest time when it took longer", () => {
    const record = lessonRecordOf(
      ID,
      "es-en",
      played([], HISTORY_LIMITS.maxAnswerMs + 1),
    );

    assert.equal(record?.rounds[0].answerMs, HISTORY_LIMITS.maxAnswerMs);
  });

  it("never puts the drill past the longest duel the server takes", () => {
    // Two days a round.
    const record = lessonRecordOf(ID, "es-en", played([], 2 * 24 * 3_600_000));

    assert.ok(record);
    assert.equal(record.durationMs, HISTORY_LIMITS.maxDurationMs);
    assert.ok(record.rounds.every((r) => r.atMs <= record.durationMs));
  });
});
