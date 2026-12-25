/**
 * Unit tests for a word lesson's drill and steps (#1299): its ten rounds,
 * their options, the round that comes back, and when the lesson is done.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { listPacks, loadPack } from "../../packs/index.ts";
import { TOPICS } from "../../packs/topics.ts";
import type { WordItem } from "../../packs/types.ts";
import {
  FIRST_STEP,
  isFinished,
  lessonRounds,
  type LessonState,
  missedWords,
  optionText,
  pickResult,
  squareMarks,
  wordLesson,
} from "./lessonDrill.ts";
import { topicLessons } from "./topicLessons.ts";

const word = (id: string): WordItem => ({
  kind: "word",
  wordType: "noun",
  id,
  target: `palabra ${id}`,
  base: [`meaning of ${id}`, `other meaning of ${id}`],
  tier: 1,
});

const WORDS = ["a", "b", "c", "d", "e"].map(word);

type Drill = Extract<LessonState, { step: "drill" }>;

const pick = (state: LessonState, wordId: string, at = 2_000) =>
  wordLesson(WORDS, state, { type: "pick", wordId, at });

const next = (state: LessonState, at = 3_000) =>
  wordLesson(WORDS, state, { type: "next", at });

const started = (seed = "seed"): Drill => {
  const state = wordLesson(WORDS, FIRST_STEP, {
    type: "start",
    seed,
    at: 1_000,
  });

  assert.equal(state.step, "drill");

  return state;
};

/** The id of a wrong option of the round shown. */
const wrongOf = (state: Drill) => {
  const round = state.rounds[state.round];
  const wrong = round.options.find((o) => o.id !== round.word.id);

  assert.ok(wrong);

  return wrong.id;
};

/** Picks the round shown, right or wrong, and moves on. */
const play = (state: LessonState, right: boolean): LessonState => {
  assert.equal(state.step, "drill");

  const drill = state;
  const wordId = right ? drill.rounds[drill.round].word.id : wrongOf(drill);

  return next(pick(drill, wordId));
};

/** Plays the drill from its start: `misses` are the rounds (0-based, as played) picked wrong. */
const playAll = (misses: number[] = [], seed = "seed"): LessonState => {
  let state: LessonState = started(seed);

  for (let i = 0; state.step === "drill"; i += 1) {
    state = play(state, !misses.includes(i));
  }

  return state;
};

describe("a lesson's drill", () => {
  it("has ten rounds: each word's meaning picked, then each meaning's word", () => {
    const rounds = lessonRounds(WORDS, "seed");

    assert.deepEqual(
      rounds.map((r) => r.kind),
      [
        ...Array<string>(5).fill("toBase"),
        ...Array<string>(5).fill("toTarget"),
      ],
    );

    for (const half of [rounds.slice(0, 5), rounds.slice(5)]) {
      assert.deepEqual(half.map((r) => r.word.id).sort(), [
        "a",
        "b",
        "c",
        "d",
        "e",
      ]);
    }
  });

  it("offers four of the lesson's own words each round, the right one among them, none twice", () => {
    for (const round of lessonRounds(WORDS, "seed")) {
      assert.equal(round.options.length, 4);
      assert.equal(new Set(round.options).size, 4);
      assert.ok(round.options.includes(round.word));
      assert.ok(round.options.every((o) => WORDS.includes(o)));
    }
  });

  it("deals the same rounds for the same seed, and another order for another", () => {
    const ids = (seed: string) =>
      lessonRounds(WORDS, seed).map(
        (r) => `${r.word.id}:${r.options.map((o) => o.id).join("")}`,
      );

    assert.deepEqual(ids("one"), ids("one"));
    assert.notDeepEqual(ids("one"), ids("two"));
  });

  it("shows a meaning round's options as main meanings and a word round's as target forms", () => {
    const [toBase] = lessonRounds(WORDS, "seed");
    const toTarget = lessonRounds(WORDS, "seed")[5];

    assert.equal(optionText(toBase, WORDS[0]), "meaning of a");
    assert.equal(optionText(toTarget, WORDS[0]), "palabra a");
  });
});

describe("the lesson's steps", () => {
  it("START opens the drill on its first round, nothing picked", () => {
    const state = started();

    assert.equal(state.round, 0);
    assert.deepEqual(state.picks, []);
    assert.equal(state.rounds.length, 10);
    assert.equal(pickResult(state), null);
  });

  it("a pick is judged and shown until the next round", () => {
    const state = started();
    const right = pick(state, state.rounds[0].word.id);
    const wrong = pick(state, wrongOf(state));

    assert.equal(pickResult(right), "right");
    assert.equal(pickResult(wrong), "wrong");
    assert.equal((right as Drill).round, 0);
    assert.equal((next(right) as Drill).round, 1);
  });

  it("ignores a second pick, a pick that isn't an option, and NEXT before a pick", () => {
    const state = started();
    const picked = pick(state, wrongOf(state));

    assert.equal(pick(picked, state.rounds[0].word.id), picked);
    assert.equal(pick(state, "zzz"), state);
    assert.equal(next(state), state);
    assert.equal(next(FIRST_STEP), FIRST_STEP);
  });

  it("is done after the tenth round when nothing was missed", () => {
    let state: LessonState = started();

    for (let i = 0; i < 9; i += 1) {
      state = play(state, true);
    }

    assert.equal(isFinished(state), false);

    const last = pick(state, (state as Drill).rounds[9].word.id);

    // Done at the last answer, before LESSON DONE shows.
    assert.equal(last.step, "drill");
    assert.equal(isFinished(last), true);

    const done = next(last);

    assert.equal(done.step, "done");
    assert.equal(isFinished(done), true);
    assert.deepEqual([...missedWords(done)], []);
  });

  it("times each pick from when its round showed, and from the drill's first round", () => {
    // START at 1,000: round 1 picked 2.5 s later, round 2 shown at 5,000 and picked 0.8 s after that.
    const state = started();
    const first = pick(state, state.rounds[0].word.id, 3_500);
    const second = pick(next(first, 5_000), state.rounds[1].word.id, 5_800);

    assert.deepEqual((second as Drill).picks, [
      { wordId: state.rounds[0].word.id, answerMs: 2_500, atMs: 2_500 },
      { wordId: state.rounds[1].word.id, answerMs: 800, atMs: 4_800 },
    ]);
  });

  it("AGAIN goes back to MEET 5 WORDS from any step, and START deals a new drill", () => {
    assert.deepEqual(
      wordLesson(WORDS, playAll(), { type: "again" }),
      FIRST_STEP,
    );
    assert.deepEqual(
      wordLesson(WORDS, started(), { type: "again" }),
      FIRST_STEP,
    );
    assert.equal(
      wordLesson(WORDS, FIRST_STEP, { type: "start", seed: "x", at: 0 }).step,
      "drill",
    );
  });

  it("START only starts from MEET 5 WORDS: a drill keeps its picks, and LESSON DONE stays", () => {
    const state = started();
    const picked = wordLesson(WORDS, state, {
      type: "pick",
      wordId: state.rounds[0].word.id,
      at: 1500,
    });
    const start = { type: "start", seed: "y", at: 6000 } as const;

    assert.equal(wordLesson(WORDS, picked, start), picked);
    assert.equal(wordLesson(WORDS, playAll(), start).step, "done");
  });
});

describe("a missed round", () => {
  it("comes back once after the tenth, the same word the same way, its options turned round", () => {
    const state = started();
    const missed = state.rounds[2];
    let after: LessonState = state;

    for (let i = 0; i < 10; i += 1) {
      after = play(after, i !== 2);
    }

    assert.equal(after.step, "drill");

    const drill = after;

    assert.equal(drill.rounds.length, 11);
    assert.equal(drill.round, 10);
    assert.equal(drill.rounds[10].word, missed.word);
    assert.equal(drill.rounds[10].kind, missed.kind);
    assert.deepEqual(drill.rounds[10].options, [...missed.options].reverse());
    assert.equal(isFinished(drill), false);
  });

  it("comes back only once: missed again, the lesson is still done", () => {
    // Round 2 missed, then its comeback (played 11th) missed too.
    const done = playAll([2, 10]);

    assert.equal(done.step, "done");
    assert.equal((done as { rounds: unknown[] }).rounds.length, 11);
  });

  it("comes back in the order missed, each once", () => {
    const state = started();
    const done = playAll([0, 9]);

    assert.equal(done.step, "done");

    const { rounds } = done;

    assert.deepEqual(
      rounds.slice(10).map((r) => r.word),
      [state.rounds[0].word, state.rounds[9].word],
    );
  });

  it("marks its word as missed at LESSON DONE, whichever way it was asked, even when its comeback was right", () => {
    const state = started();
    const done = playAll([1, 7]);

    assert.deepEqual(
      [...missedWords(done)].sort(),
      [state.rounds[1].word.id, state.rounds[7].word.id].sort(),
    );
  });
});

describe("the round squares", () => {
  it("are ten: the round shown gold, the rest still to come", () => {
    assert.deepEqual(squareMarks(started()), [
      "now",
      ...Array<string>(9).fill("later"),
    ]);
  });

  it("show a judged round's result, and the next round gold already", () => {
    const state = started();
    const wrong = pick(state, wrongOf(state));

    assert.deepEqual(squareMarks(wrong).slice(0, 3), ["wrong", "now", "later"]);
    assert.deepEqual(squareMarks(play(play(state, true), false)).slice(0, 4), [
      "right",
      "wrong",
      "now",
      "later",
    ]);
  });

  it("stay ten when a round comes back: its square is gold while it is asked again, then shows the new answer", () => {
    let state: LessonState = started();

    for (let i = 0; i < 10; i += 1) {
      state = play(state, i !== 2 && i !== 9);
    }

    // Round 3's comeback is shown; round 10's still waits, red.
    assert.deepEqual(squareMarks(state), [
      "right",
      "right",
      "now",
      ...Array<string>(6).fill("right"),
      "wrong",
    ]);

    const drill = state as Drill;
    const right = pick(drill, drill.rounds[10].word.id);

    assert.equal(squareMarks(right)[2], "right");
    assert.equal(squareMarks(right)[9], "now");

    const done = play(play(state, true), false);

    assert.equal(done.step, "done");
    assert.equal(squareMarks(done)[2], "right");
    assert.equal(squareMarks(done)[9], "wrong");
  });

  it("show the tenth round's miss red while it is judged, though it is the next one asked", () => {
    let state: LessonState = started();

    for (let i = 0; i < 9; i += 1) {
      state = play(state, true);
    }

    const missed = pick(state, wrongOf(state as Drill));

    assert.equal(squareMarks(missed)[9], "wrong");
    assert.equal(squareMarks(next(missed))[9], "now");
  });

  it("are all still to come on MEET 5 WORDS", () => {
    assert.deepEqual(squareMarks(FIRST_STEP), Array<string>(10).fill("later"));
  });
});

describe("every pack", () => {
  for (const { id } of listPacks()) {
    it(`${id}: every round of every lesson shows four different options`, async () => {
      const pack = await loadPack(id);

      for (const topic of TOPICS) {
        topicLessons(pack, topic).forEach((lesson, n) => {
          const rounds = lessonRounds(lesson, `${topic}:${String(n)}`);

          assert.equal(rounds.length, 10);

          for (const round of rounds) {
            const shown = round.options.map((o) => optionText(round, o));

            assert.equal(
              new Set(shown).size,
              4,
              `${topic} lesson ${String(n + 1)}, ${round.word.id}: ${shown.join(" | ")}`,
            );
          }
        });
      }
    });
  }
});
