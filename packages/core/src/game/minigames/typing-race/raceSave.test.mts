/**
 * Unit tests for what an account's Typing race run saves (ADR 0008).
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { RULES } from "../../../config/game.ts";
import { initialRace, type RaceAction, raceReducer } from "./race.ts";
import { raceSave } from "./raceSave.ts";
import type { RacePiece } from "./raceText.ts";

const word = (id: string, text: string): RacePiece => ({
  itemId: id,
  promptId: id,
  words: [text],
});

/** A gap sentence of four words, then one more. */
const SENTENCES: RacePiece[] = [
  { itemId: "s1", promptId: "g1", words: ["el", "gato", "come", "pez"] },
  { itemId: "s2", promptId: "g2", words: ["la", "casa"] },
];

const WORDS = [
  word("w1", "gato"),
  word("w2", "perro"),
  word("w3", "pez"),
  word("w4", "casa"),
];

/** A run on `pieces` against this best, the player typing `typed` in it. */
function runOn(
  pieces: RacePiece[],
  best: number | null,
  typed: string,
  ...end: RaceAction[]
) {
  const ticks = Array.from({ length: RULES.countdownFrom }, (): RaceAction => ({
    type: "tick",
  }));

  const actions: RaceAction[] = [
    { type: "loadBest", best },
    { type: "countdown" },
    ...ticks,
    { type: "start", pieces, at: 1000 },
    { type: "input", value: typed, composing: "", at: 2000 },
    ...end,
  ];

  return actions.reduce(raceReducer, initialRace());
}

const run = (best: number | null, typed: string, ...end: RaceAction[]) =>
  runOn(WORDS, best, typed, ...end);

/** The snow catches Stik a minute in, then game over. */
const caught: RaceAction[] = [{ type: "stop", at: 61_000 }, { type: "timeUp" }];

describe("raceSave", () => {
  it("reads a finished run's mistyped items before it is sent, in the order they were typed", () => {
    assert.deepEqual(raceSave(run(10, "gato pero pex ", ...caught)).readFirst, [
      "w2",
      "w3",
    ]);
  });

  it("reads nothing for a run with no mistyped word", () => {
    assert.deepEqual(raceSave(run(10, "gato perro ", ...caught)).readFirst, []);
  });

  it("offers a new best WPM as the account's best", () => {
    assert.equal(raceSave(run(1, "gato perro ", ...caught)).offerBest, true);
  });

  it("offers any WPM while the account's best is unknown", () => {
    assert.equal(raceSave(run(null, "gato ", ...caught)).offerBest, true);
  });

  it("doesn't offer a WPM below the best, or a run with no right word", () => {
    assert.equal(raceSave(run(5, "gato ", ...caught)).offerBest, false);
    assert.equal(raceSave(run(null, "gat ", ...caught)).offerBest, false);
  });

  it("only sends a run left before game over", () => {
    assert.deepEqual(raceSave(run(null, "gato pero ")), {
      readFirst: [],
      offerBest: false,
      keepsHistory: true,
    });
  });

  it("only offers the best of a run caught before its first whole sentence", () => {
    for (const best of [null, 0, 1]) {
      assert.deepEqual(
        raceSave(runOn(SENTENCES, best, "el gato come ", ...caught)),
        { readFirst: [], offerBest: true, keepsHistory: false },
      );
    }
  });

  it("sends nothing of a run with no right word and no whole sentence", () => {
    assert.deepEqual(raceSave(runOn(SENTENCES, null, "la ", ...caught)), {
      readFirst: [],
      offerBest: false,
      keepsHistory: false,
    });
  });

  it("sends nothing of a run left before its first whole sentence", () => {
    assert.deepEqual(raceSave(runOn(SENTENCES, null, "el gato ")), {
      readFirst: [],
      offerBest: false,
      keepsHistory: false,
    });
  });

  it("keeps a run with a whole sentence in word history, a new best or not", () => {
    const typed = "el gato come pez la ";

    assert.deepEqual(raceSave(runOn(SENTENCES, 1, typed, ...caught)), {
      readFirst: [],
      offerBest: true,
      keepsHistory: true,
    });
    assert.deepEqual(raceSave(runOn(SENTENCES, 50, typed, ...caught)), {
      readFirst: [],
      offerBest: false,
      keepsHistory: true,
    });
  });
});
