/**
 * Unit tests for a flashcard session (#764): flipping, rating, AGAIN cards
 * coming back, and what the session end counts.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  type CardRating,
  comeBackTimes,
  RATINGS,
} from "../../game/fsrs/cardOf.ts";
import {
  answerFits,
  firstRatings,
  flashcardAsks,
  ratingFits,
  sessionComeBackTimes,
  sessionScore,
  startSession,
  studyRecordOf,
  studyReducer,
  type StudySession,
} from "./flashcards.ts";

/** Flip the current card at `at` and rate it a second later. */
const flipAndRate = (
  s: StudySession,
  rating: CardRating,
  at: number,
): StudySession =>
  studyReducer(studyReducer(s, { type: "flip", at }), {
    type: "rate",
    rating,
    at: at + 1000,
  });

const rateAll = (s: StudySession, ratings: CardRating[]) =>
  ratings.reduce((state, r, i) => flipAndRate(state, r, 10_000 * (i + 1)), s);

describe("studyReducer", () => {
  it("shows the front first, and flips to the answer", () => {
    const s = startSession(["a", "b"], 0);

    assert.equal(s.queue[0], "a");
    assert.equal(s.flippedAt, null);
    assert.equal(studyReducer(s, { type: "flip", at: 2500 }).flippedAt, 2500);
  });

  it("only takes a rating once the card is flipped", () => {
    const s = startSession(["a", "b"], 0);

    assert.equal(studyReducer(s, { type: "rate", rating: "good", at: 1 }), s);
  });

  it("keeps each rating with the time from showing the card to the flip", () => {
    let s = startSession(["a", "b"], 0);

    s = studyReducer(s, { type: "flip", at: 4000 });
    s = studyReducer(s, { type: "rate", rating: "hard", at: 6000 });

    assert.deepEqual(s.ratings, [
      { itemId: "a", rating: "hard", answerMs: 4000, at: 6000 },
    ]);
    assert.deepEqual(s.queue, ["b"]);
    assert.equal(s.flippedAt, null);
    assert.equal(s.shownAt, 6000);
  });

  it("brings an AGAIN card back after 3 other cards", () => {
    const s = flipAndRate(
      startSession(["a", "b", "c", "d", "e"], 0),
      "again",
      1,
    );

    assert.deepEqual(s.queue, ["b", "c", "d", "a", "e"]);
  });

  it("brings an AGAIN card back at the end when fewer than 3 are left, and straight away when it is the last", () => {
    const fewer = flipAndRate(startSession(["a", "b", "c"], 0), "again", 1);
    const last = flipAndRate(startSession(["a"], 0), "again", 1);

    assert.deepEqual(fewer.queue, ["b", "c", "a"]);
    assert.deepEqual(last.queue, ["a"]);
  });

  it("ends once every card was rated without AGAIN", () => {
    const s = rateAll(startSession(["a", "b"], 0), ["again", "good", "easy"]);

    assert.deepEqual(s.queue, []);
    assert.equal(s.ratings.length, 3);
  });
});

describe("the session end", () => {
  const s = rateAll(startSession(["a", "b", "c", "d"], 0), [
    "again",
    "hard",
    "good",
    "easy",
    "good",
  ]);

  it("counts each card once, by the rating it was first given", () => {
    const counts = firstRatings(s);

    assert.deepEqual(
      RATINGS.map((r) => counts[r]),
      [1, 1, 1, 1],
    );
  });

  it("scores the cards rated GOOD or EASY the first time", () => {
    assert.equal(sessionScore(s), 2);
  });
});

describe("studyRecordOf", () => {
  const s = rateAll(startSession(["a", "b"], 5000), ["again", "good", "hard"]);
  const record = studyRecordOf(
    "id-1",
    { packId: "en-ko", direction: "toBase" },
    s,
    60_000,
  );

  it("keeps the session as a solo flashcards duel scored by first GOOD or EASY ratings", () => {
    assert.equal(record.minigameId, "flashcards");
    assert.equal(record.mode, "solo");
    assert.equal(record.direction, "toBase");
    assert.equal(record.score, 1);
    assert.equal(record.durationMs, 55_000);
    assert.equal(record.rounds.length, 3);
  });

  it("keeps each rating as a round in the direction's prompt kind, AGAIN as wrong", () => {
    assert.deepEqual(record.rounds[0], {
      itemId: "a",
      promptId: "a",
      promptKind: "toBase",
      outcome: "wrong",
      given: null,
      answerMs: 10_000 - 5000,
      stage: 1,
      atMs: 11_000 - 5000,
      rating: "again",
    });
    assert.deepEqual(
      record.rounds.map((r) => [r.outcome, r.rating]),
      [
        ["wrong", "again"],
        ["correct", "good"],
        ["correct", "hard"],
      ],
    );
  });
});

describe("studyRecordOf under BOTH", () => {
  const s = rateAll(startSession(["a", "b"], 5000), ["good", "easy"]);
  const record = studyRecordOf(
    "id-2",
    {
      packId: "en-ko",
      direction: null,
      directions: new Map([
        ["a", "toTarget"],
        ["b", "toBase"],
      ]),
    },
    s,
    60_000,
  );

  it("keeps the duel with no direction, and each round in its card's", () => {
    assert.equal(record.direction, null);
    assert.deepEqual(
      record.rounds.map((r) => [r.itemId, r.promptKind]),
      [
        ["a", "toTarget"],
        ["b", "toBase"],
      ],
    );
  });
});

describe("flashcardAsks", () => {
  it("asks only the session's direction", () => {
    assert.equal(flashcardAsks("toBase", "toBase"), true);
    assert.equal(flashcardAsks("toBase", "toTarget"), false);
  });

  it("asks either direction under BOTH (no direction)", () => {
    assert.equal(flashcardAsks(null, "toBase"), true);
    assert.equal(flashcardAsks(null, "toTarget"), true);
  });

  it("never asks another prompt kind", () => {
    assert.equal(flashcardAsks(null, "matchToBase"), false);
    assert.equal(flashcardAsks(null, "gap"), false);
  });
});

describe("ratingFits", () => {
  it("needs a rating on every flashcard round, with AGAIN wrong and the rest right", () => {
    assert.equal(
      ratingFits("flashcards", { outcome: "wrong", rating: "again" }),
      true,
    );
    assert.equal(
      ratingFits("flashcards", { outcome: "correct", rating: "hard" }),
      true,
    );
    assert.equal(
      ratingFits("flashcards", { outcome: "correct", rating: "again" }),
      false,
    );
    assert.equal(
      ratingFits("flashcards", { outcome: "wrong", rating: "good" }),
      false,
    );
    assert.equal(
      ratingFits("flashcards", { outcome: "timeout", rating: "again" }),
      false,
    );
    assert.equal(
      ratingFits("flashcards", { outcome: "correct", rating: null }),
      false,
    );
  });

  it("never takes a rating on a game's round", () => {
    assert.equal(
      ratingFits("word-strike", { outcome: "correct", rating: null }),
      true,
    );
    assert.equal(ratingFits("word-strike", { outcome: "correct" }), true);
    assert.equal(
      ratingFits("word-strike", { outcome: "correct", rating: "good" }),
      false,
    );
  });
});

describe("sessionComeBackTimes", () => {
  const before = { at: new Date(Date.UTC(2026, 11, 1)), right: true };
  const card = {
    itemId: "a",
    direction: "toBase" as const,
    answers: [before],
    note: null,
  };
  const start = Date.UTC(2026, 11, 18, 10);

  it("previews from the card's answers when it wasn't rated this session", () => {
    const s = startSession(["a", "b"], start);
    const now = new Date(start + 5000);

    assert.deepEqual(
      sessionComeBackTimes(card, s, now),
      comeBackTimes([before], now),
    );
  });

  it("counts this session's ratings of the card, AGAIN as a miss, and no other card's", () => {
    let s = startSession(["a", "b"], start);

    s = flipAndRate(s, "again", start + 1000);
    s = flipAndRate(s, "good", start + 3000);

    const now = new Date(start + 9000);

    assert.deepEqual(
      sessionComeBackTimes(card, s, now),
      comeBackTimes(
        [before, { at: new Date(start + 2000), right: false, rating: "again" }],
        now,
      ),
    );
  });
});

describe("answerFits", () => {
  it("has an answer and its time exactly when the round didn't time out", () => {
    const at = { given: "x", answerMs: 900 };
    const none = { given: null, answerMs: null };

    assert.equal(
      answerFits("word-strike", { outcome: "correct", ...at }),
      true,
    );
    assert.equal(
      answerFits("word-strike", { outcome: "timeout", ...none }),
      true,
    );
    assert.equal(
      answerFits("word-strike", { outcome: "timeout", ...at }),
      false,
    );
    assert.equal(
      answerFits("word-strike", { outcome: "correct", ...none }),
      false,
    );
  });

  it("lets a flashcard rated EASY have no time: a word known before it was shown (#996)", () => {
    const card = { outcome: "correct", given: null } as const;

    assert.equal(
      answerFits("flashcards", { ...card, answerMs: 1200, rating: "good" }),
      true,
    );
    assert.equal(
      answerFits("flashcards", { ...card, answerMs: null, rating: "easy" }),
      true,
    );
    assert.equal(
      answerFits("flashcards", { ...card, answerMs: null, rating: "good" }),
      false,
    );
    assert.equal(
      answerFits("word-strike", { ...card, answerMs: null, rating: "easy" }),
      false,
    );
  });
});
