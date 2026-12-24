/**
 * Unit tests for the study screen's options board as both apps show it
 * (#1090, #1094): which deck it opens on, what each row can take, and the
 * value one ◂ ▸ step picks.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  type BoardState,
  openingSet,
  stepBoard,
  studyBoard,
  typeOpeningSet,
} from "./studyBoard.ts";
import type { StudyDeck } from "./studyExercises.ts";
import type { StudyShelf } from "./studyShelf.ts";

const deck = (words: number, gaps = words): StudyDeck => ({
  words,
  sentences: { "gap-guard": gaps },
  first: {},
});

/** A shelf with `due` cards due each way, 30 new words and a last game that missed 6. */
function shelfOf(due: { toTarget: number; toBase: number }): StudyShelf {
  const none = deck(0);
  const both = due.toTarget + due.toBase;

  return {
    due: {
      toTarget: { due: [], tomorrow: 0, cards: 0 },
      toBase: { due: [], tomorrow: 0, cards: 0 },
    },
    items: 0,
    dueSentences: { toTarget: {}, toBase: {} },
    answerMs: 3000,
    newWords: { easy: 30, normal: 30, hard: 30 },
    newSentences: { easy: {}, normal: {}, hard: {} },
    trouble: none,
    learning: none,
    justMet: none,
    solid: none,
    dueDecks: {
      toTarget: deck(due.toTarget),
      toBase: deck(due.toBase),
      both: deck(both),
    },
    newDecks: { easy: deck(30), normal: deck(30), hard: deck(30, 2) },
    lastGame: deck(6),
  };
}

const state = (over: Partial<BoardState>): BoardState => ({
  shelf: shelfOf({ toTarget: 0, toBase: 12 }),
  link: null,
  set: "due",
  openedOn: "due",
  wayPicked: false,
  remembered: "toBase",
  both: false,
  storedType: "flashcards",
  chosenSize: null,
  difficulty: "normal",
  ...over,
});

describe("studyBoard", () => {
  it("deals DUE in the direction, ten cards to start", () => {
    const board = studyBoard(state({}));

    assert.deepEqual(board.choice, {
      set: "due",
      direction: "toBase",
      type: "flashcards",
      size: 10,
    });
    assert.equal(board.count, 12);
  });

  it("opens DIRECTION on the way with cards due until it is stepped", () => {
    const shelf = shelfOf({ toTarget: 4, toBase: 0 });

    assert.equal(studyBoard(state({ shelf })).choice.direction, "toTarget");
    assert.equal(
      studyBoard(state({ shelf, wayPicked: true })).choice.direction,
      "toBase",
    );
  });

  it("keeps BOTH for Flashcards, and greys it under a drill", () => {
    const flashcards = studyBoard(state({ both: true }));
    const drill = studyBoard(state({ both: true, storedType: "gap-guard" }));

    assert.equal(flashcards.choice.direction, "both");
    assert.equal(drill.choice.direction, "toBase");
    assert.equal(drill.open.direction("both"), false);
  });

  it("plays Flashcards when the deck has too few words for the drill", () => {
    const board = studyBoard(
      state({ set: "new", difficulty: "hard", storedType: "gap-guard" }),
    );

    assert.equal(board.choice.type, "flashcards");
    assert.equal(board.open.type("gap-guard"), false);
    assert.equal(board.open.type("word-strike"), true);
  });

  it("opens a game over's LAST GAME at all its words, over the shelf's", () => {
    const board = studyBoard(
      state({ set: "missed", link: { set: "missed", deck: deck(14) } }),
    );

    assert.equal(board.count, 14);
    assert.equal(board.choice.size, 14);
    assert.equal(studyBoard(state({ set: "missed" })).choice.size, 6);
  });

  it("puts a scene's deck first, and skips the empty decks", () => {
    const board = studyBoard(
      state({ link: { set: "scene", deck: deck(8) }, set: "scene" }),
    );

    assert.deepEqual(board.sets.slice(0, 2), ["scene", "missed"]);
    assert.equal(board.open.deck("trouble"), false);
    assert.deepEqual(stepBoard(board, "deck", -1), {
      row: "deck",
      set: "new",
    });
  });

  it("puts MIXED UP's or RIGHT BUT SLOW's linked deck first, ten cards to start", () => {
    for (const set of ["mixed", "slow"] as const) {
      const board = studyBoard(state({ link: { set, deck: deck(14) }, set }));

      assert.deepEqual(board.sets.slice(0, 2), [set, "missed"]);
      assert.equal(board.count, 14);
      assert.equal(board.choice.size, 10);
    }

    assert.equal(studyBoard(state({})).sets.includes("mixed"), false);
  });

  it("greys LEVEL off NEW WORDS", () => {
    assert.equal(studyBoard(state({})).open.row("level"), false);
    assert.equal(studyBoard(state({ set: "new" })).open.row("level"), true);
  });
});

describe("stepBoard", () => {
  it("steps DIRECTION past BOTH under a drill", () => {
    const board = studyBoard(state({ storedType: "word-strike" }));

    assert.deepEqual(stepBoard(board, "direction", 1), {
      row: "direction",
      direction: "toTarget",
    });
  });

  it("moves SIZE by one, held to the deck", () => {
    const board = studyBoard(state({ chosenSize: 12 }));

    assert.deepEqual(stepBoard(board, "size", 1), { row: "size", size: 12 });
    assert.deepEqual(stepBoard(board, "size", -1), { row: "size", size: 11 });
  });

  it("leaves SIZE while the deck is unknown", () => {
    assert.equal(
      stepBoard(studyBoard(state({ shelf: null })), "size", 1),
      null,
    );
  });
});

describe("openingSet", () => {
  it("opens on the linked deck, else DUE with cards due, else NEW WORDS", () => {
    const none = shelfOf({ toTarget: 0, toBase: 0 });

    assert.equal(openingSet("missed", none), "missed");
    assert.equal(openingSet(null, shelfOf({ toTarget: 1, toBase: 0 })), "due");
    assert.equal(openingSet(null, none), "new");
    assert.equal(openingSet(null, null), "due");
  });
});

describe("typeOpeningSet", () => {
  const opening = (
    shelf: StudyShelf | null,
    opened: "due" | "new" = "due",
    over: Partial<Parameters<typeof typeOpeningSet>[2]> = {},
  ) =>
    typeOpeningSet(opened, "gap-guard", {
      shelf,
      link: null,
      direction: "toTarget",
      difficulty: "normal",
      ...over,
    });

  it("keeps the opening deck when it can be played as the asked type", () => {
    assert.equal(opening(shelfOf({ toTarget: 8, toBase: 0 })), "due");
  });

  it("moves to the first deck in DECK's order that can, when it can't", () => {
    // 3 due, under the drill's 5: LAST GAME's 6 are next in DECK's order.
    assert.equal(opening(shelfOf({ toTarget: 3, toBase: 0 })), "missed");
    assert.equal(
      opening({ ...shelfOf({ toTarget: 3, toBase: 0 }), lastGame: null }),
      "new",
    );
    // HARD's new words have 2 gap sentences: the next deck with 5 is taken.
    assert.equal(
      opening(
        {
          ...shelfOf({ toTarget: 0, toBase: 0 }),
          lastGame: null,
          trouble: deck(7),
        },
        "new",
        { difficulty: "hard" },
      ),
      "trouble",
    );
  });

  it("keeps the opening deck when no deck can, or the shelf isn't known", () => {
    const none = { ...shelfOf({ toTarget: 0, toBase: 0 }), lastGame: null };
    const empty = {
      ...none,
      newDecks: { easy: deck(30, 0), normal: deck(30, 0), hard: deck(30, 0) },
    };

    assert.equal(opening(empty, "new"), "new");
    assert.equal(opening(null), "due");
  });
});
