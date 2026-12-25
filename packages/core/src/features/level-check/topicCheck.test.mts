/**
 * Unit tests for TOPICS YOU KNOW? (#996): dealing a topic band, picking
 * topics, and which of the words tapped are saved as known.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { isRightAnswer } from "../../game/answer.ts";
import { topicWords } from "../../game/minigames/shared/topicWords.ts";
import type { Round } from "../../game/types.ts";
import { loadMadeUp, loadPack } from "../../packs/index.ts";
import {
  dealTopicBand,
  FIRST_TOPIC_STATE,
  knownRecordOf,
  topicCheck,
  type TopicCheckAction,
  type TopicCheckState,
} from "./topicCheck.ts";

const pack = await loadPack("ko-en");
const madeUp = await loadMadeUp("ko-en");
const deck = { pack, madeUp };

const byId = new Map(pack.words.map((w) => [w.id, w]));
const realOf = (tiles: { id: string; real: boolean }[]) =>
  tiles.filter((t) => t.real).map((t) => byId.get(t.id));

describe("dealTopicBand", () => {
  it("deals 10 of the topic's words from the difficulty's tiers and 5 made-up words", () => {
    const tiles = dealTopicBand(deck, "easy", "food", "seed", 0);
    const real = realOf(tiles);

    assert.equal(tiles.length, 15);
    assert.equal(real.length, 10);
    assert.equal(tiles.filter((t) => !t.real).length, 5);
    assert.ok(real.every((w) => w?.tier === 1 && w.topics?.includes("food")));
  });

  it("draws every tier on HARD", () => {
    const tiers = new Set(
      Array.from({ length: 20 }, (_, i) =>
        realOf(dealTopicBand(deck, "hard", "food", String(i), 0)).map(
          (w) => w?.tier,
        ),
      ).flat(),
    );

    assert.deepEqual([...tiers].sort(), [1, 2, 3]);
  });

  it("tops up from the topic's higher tiers when its tiers have too few", () => {
    const short = {
      ...deck,
      pack: {
        ...pack,
        words: topicWords(pack, "food")
          .filter((w) => w.tier === 1)
          .slice(0, 4)
          .concat(topicWords(pack, "food").filter((w) => w.tier > 1)),
      },
    };
    const real = realOf(dealTopicBand(short, "easy", "food", "seed", 0));

    assert.equal(real.length, 10);
    assert.equal(real.filter((w) => w?.tier === 1).length, 4);
  });

  it("shows no text twice", () => {
    for (let i = 0; i < 30; i++) {
      const texts = dealTopicBand(deck, "hard", "work", String(i), 0).map(
        (t) => t.text,
      );

      assert.equal(new Set(texts).size, texts.length);
    }
  });

  it("deals the same band for the same seed", () => {
    assert.deepEqual(
      dealTopicBand(deck, "normal", "travel", "a", 0),
      dealTopicBand(deck, "normal", "travel", "a", 0),
    );
  });
});

const topicDeck = { ...deck, difficulty: "easy" as const };
const run = (state: TopicCheckState, ...actions: TopicCheckAction[]) =>
  actions.reduce((s, a) => topicCheck(topicDeck, s, a), state);

/** Tap `real` real tiles and `madeUp` made-up ones of the band shown, then NEXT. */
function tapAndNext(s: TopicCheckState, real: number, madeUp = 0) {
  assert.equal(s.step, "band");

  const ids = [
    ...s.tiles.filter((t) => t.real).slice(0, real),
    ...s.tiles.filter((t) => !t.real).slice(0, madeUp),
  ].map((t) => t.id);

  return run(s, ...ids.map((id) => ({ type: "toggle", id }) as const), {
    type: "next",
  });
}

const rightOption = (round: Round) =>
  (round.options ?? []).find((o) => isRightAnswer(pack, round, o)) ?? "";
const wrongOption = (round: Round) =>
  (round.options ?? []).find((o) => !isRightAnswer(pack, round, o)) ?? "";

/** Answer the quick check, missing the first `misses` rounds. */
function answerAll(s: TopicCheckState, misses: number) {
  assert.equal(s.step, "quick");

  return run(
    s,
    ...s.rounds.map(
      (r, i) =>
        ({
          type: "answer",
          option: i < misses ? wrongOption(r) : rightOption(r),
        }) as const,
    ),
  );
}

describe("picking topics", () => {
  it("picks and unpicks, at most 3", () => {
    const s = run(
      FIRST_TOPIC_STATE,
      { type: "pick", topic: "food" },
      { type: "pick", topic: "travel" },
      { type: "pick", topic: "home" },
      { type: "pick", topic: "work" },
    );

    assert.deepEqual(s, { step: "pick", picked: ["food", "travel", "home"] });
    assert.deepEqual(run(s, { type: "pick", topic: "travel" }), {
      step: "pick",
      picked: ["food", "home"],
    });
  });

  it("does nothing on CHECK with no topic picked", () => {
    assert.deepEqual(
      run(FIRST_TOPIC_STATE, { type: "check", seed: "s" }),
      FIRST_TOPIC_STATE,
    );
  });

  it("checks one band per topic, in the picked order", () => {
    const s = run(
      FIRST_TOPIC_STATE,
      { type: "pick", topic: "travel" },
      { type: "pick", topic: "food" },
      { type: "check", seed: "s" },
    );

    assert.equal(s.step, "band");
    assert.deepEqual(s.tiles, dealTopicBand(deck, "easy", "travel", "s", 0));

    const second = tapAndNext(s, 9);

    assert.equal(second.step, "band");
    assert.deepEqual(second.tiles, dealTopicBand(deck, "easy", "food", "s", 1));
  });
});

/** Pick FOOD AND DRINK and TRAVEL AND TRANSPORT, then CHECK. */
const twoBands = () =>
  run(
    FIRST_TOPIC_STATE,
    { type: "pick", topic: "food" },
    { type: "pick", topic: "travel" },
    { type: "check", seed: "s" },
  );

describe("what is saved", () => {
  it("saves the real words tapped in passed bands, less the quick check's miss", () => {
    const first = twoBands();

    assert.equal(first.step, "band");

    const tapped = first.tiles.filter((t) => t.real).slice(0, 9);
    // FOOD AND DRINK passes at 9; TRAVEL AND TRANSPORT fails at 3.
    const quick = tapAndNext(tapAndNext(first, 9), 3);

    assert.equal(quick.step, "quick");
    assert.equal(quick.rounds.length, 5);
    assert.ok(quick.rounds.every((r) => tapped.some((t) => t.id === r.itemId)));

    const result = answerAll(quick, 1);

    assert.equal(result.step, "result");
    assert.deepEqual(result.quick, { right: 4, of: 5 });
    assert.deepEqual(
      result.saved.toSorted(),
      tapped
        .map((t) => t.id)
        .filter((id) => id !== quick.rounds[0]?.itemId)
        .toSorted(),
    );
    assert.deepEqual(
      result.checked.map((b) => [b.topic, b.known.length, b.passed]),
      [
        ["food", 9, true],
        ["travel", 3, false],
      ],
    );
  });

  it("saves nothing at two quick check misses", () => {
    const result = answerAll(tapAndNext(tapAndNext(twoBands(), 10), 10), 2);

    assert.equal(result.step, "result");
    assert.deepEqual(result.saved, []);
  });

  it("never saves made-up words, and a band they fail saves nothing", () => {
    // 10 real less 2 × 2 made-up is 6: under the pass score.
    const result = tapAndNext(tapAndNext(twoBands(), 10, 2), 4);

    assert.deepEqual(result, {
      step: "result",
      checked: result.step === "result" ? result.checked : [],
      quick: null,
      saved: [],
    });
  });

  it("asks and saves a word tapped in two passed bands once", () => {
    const tiles = dealTopicBand(deck, "easy", "food", "s", 0);
    const ids = tiles.filter((t) => t.real).map((t) => t.id);
    const result = answerAll(
      run(
        {
          step: "band",
          seed: "s",
          topics: ["food", "travel"],
          topic: "travel",
          tiles,
          tapped: ids,
          checked: [{ topic: "food", known: ids, real: 10, passed: true }],
        },
        { type: "next" },
      ),
      0,
    );

    assert.equal(result.step, "result");
    assert.deepEqual(result.saved.toSorted(), ids.toSorted());
  });
});

describe("knownRecordOf", () => {
  it("keeps the saved words as one solo flashcards duel, each rated EASY with no time", () => {
    assert.deepEqual(knownRecordOf("id", "ko-en", ["a", "b"]), {
      id: "id",
      packId: "ko-en",
      minigameId: "flashcards",
      direction: "toBase",
      mode: "solo",
      score: 2,
      stageReached: 1,
      durationMs: 0,
      rounds: ["a", "b"].map((itemId) => ({
        itemId,
        promptId: itemId,
        promptKind: "toBase",
        outcome: "correct",
        given: null,
        answerMs: null,
        stage: 1,
        atMs: 0,
        rating: "easy",
      })),
    });
  });
});
