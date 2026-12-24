/**
 * Unit tests for a Letter soup run as word history keeps it (#1290), and
 * game over's two lists.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { PlayedRound, Round } from "../../game/types.ts";
import { foundWords, leftInPot, soupRecord } from "./soupRecord.ts";
import { initialSoup, type SoupState } from "./soupRun.ts";

const round = (word: string): Round => ({
  itemId: `word.${word}`,
  promptId: `word.${word}`,
  tier: 1,
  promptKind: "toTarget",
  prompt: { text: `the ${word}`, lang: "en", dir: "ltr" },
  accepted: [word],
  reveal: { text: word, lang: "es", dir: "ltr" },
  answerLang: { code: "es", dir: "ltr", name: "Spanish", script: "latin" },
});
const found: PlayedRound = {
  round: round("gato"),
  reason: "correct",
  given: "gato",
  answerMs: 3000.4,
  atMs: 3000.4,
  stage: 1,
};
const left: PlayedRound = {
  round: round("sol"),
  reason: "timeout",
  answerMs: null,
  atMs: 75_000,
  stage: 2,
};
const run = (over: Partial<SoupState> = {}): SoupState => ({
  ...initialSoup(null),
  phase: "gameOver",
  difficulty: "normal",
  bowl: 2,
  score: 80,
  startedAt: 1000,
  rounds: [found, left],
  ...over,
});
const ID = "00000000-0000-4000-8000-000000000000";

describe("soupRecord", () => {
  it("is a solo Word Strike duel to the target language, answered by PICK", () => {
    const record = soupRecord(ID, "es-en", run(), 91_000);

    assert.deepEqual(
      [
        record?.id,
        record?.packId,
        record?.minigameId,
        record?.direction,
        record?.answerBy,
        record?.mode,
      ],
      [ID, "es-en", "word-strike", "toTarget", "pick", "solo"],
    );
    assert.equal(record?.durationMs, 90_000);
    assert.equal(record.stageReached, 2);
  });

  it("keeps a found word as right and a word left at TIME UP as too slow", () => {
    assert.deepEqual(soupRecord(ID, "es-en", run(), 91_000)?.rounds, [
      {
        itemId: "word.gato",
        promptId: "word.gato",
        promptKind: "toTarget",
        outcome: "correct",
        given: "gato",
        answerMs: 3000,
        stage: 1,
        atMs: 3000,
      },
      {
        itemId: "word.sol",
        promptId: "word.sol",
        promptKind: "toTarget",
        outcome: "timeout",
        given: null,
        answerMs: null,
        stage: 2,
        atMs: 75_000,
      },
    ]);
  });

  it("keeps the score out of the duel: the run's best is its own", () => {
    assert.equal(soupRecord(ID, "es-en", run(), 91_000)?.score, 0);
  });

  it("is none on EASY, where the word was on screen", () => {
    assert.equal(
      soupRecord(ID, "es-en", run({ difficulty: "easy" }), 91_000),
      null,
    );
  });

  it("is kept on HARD", () => {
    assert.ok(soupRecord(ID, "es-en", run({ difficulty: "hard" }), 91_000));
  });

  it("is none for a run left before any word was found or left", () => {
    assert.equal(soupRecord(ID, "es-en", run({ rounds: [] }), 91_000), null);
  });
});

describe("game over's lists", () => {
  it("are the words left in the pot, then the words found, each in order", () => {
    const state = run({ rounds: [found, left, { ...found, stage: 2 }] });

    assert.deepEqual(leftInPot(state), [left]);
    assert.deepEqual(foundWords(state), [found, { ...found, stage: 2 }]);
  });
});
