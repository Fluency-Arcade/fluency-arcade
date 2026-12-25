/**
 * Unit tests for the TYPE and DIRECTION a linked deck opens on for one
 * visit (#1296): ONE LETTER OFF's typed drill to the target language.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { drillChoices, linkDrill, steppedDrill } from "./linkDrill.ts";
import { type BoardState, stepBoard, studyBoard } from "./studyBoard.ts";

const counts = (words: number) => ({ words, sentences: {}, first: {} });
const deck = (words: number) => ({ ...counts(words), topics: {} });

/** The board on ONE LETTER OFF's deck of `words`, with FLASHCARDS, target → base and BOTH remembered. */
const board = (words: number, drill = linkDrill("slips", null)) =>
  studyBoard({
    shelf: null,
    link: { set: "slips", deck: deck(words) },
    set: "slips",
    openedOn: "slips",
    wayPicked: false,
    chosenSize: null,
    difficulty: "normal",
    topics: [],
    storedTopic: "all",
    openedTopic: "all",
    ...drillChoices(drill, {
      storedType: "flashcards",
      remembered: "toBase",
      both: true,
    }),
  } satisfies BoardState);

describe("linkDrill", () => {
  it("opens ONE LETTER OFF on a typed drill to the target language", () => {
    assert.deepEqual(linkDrill("slips", null), {
      type: "word-strike",
      direction: "toTarget",
    });
  });

  it("leaves a link's own TYPE to it", () => {
    assert.deepEqual(linkDrill("slips", "multiple-choice"), {
      type: null,
      direction: "toTarget",
    });
  });

  it("holds nothing for any other deck, or none", () => {
    for (const set of [
      "mixed",
      "slow",
      "scene",
      "missed",
      "due",
      null,
    ] as const) {
      assert.deepEqual(linkDrill(set, null), { type: null, direction: null });
    }
  });
});

describe("drillChoices", () => {
  it("shows the visit's TYPE and DIRECTION over the remembered, never BOTH", () => {
    assert.deepEqual(
      drillChoices(
        { type: "word-strike", direction: "toTarget" },
        { storedType: "flashcards", remembered: "toBase", both: true },
      ),
      { storedType: "word-strike", remembered: "toTarget", both: false },
    );
  });

  it("follows the remembered ones for a row the visit doesn't hold", () => {
    const remembered = {
      storedType: "gap-guard",
      remembered: "toBase",
      both: true,
    } as const;

    assert.deepEqual(
      drillChoices({ type: null, direction: null }, remembered),
      remembered,
    );
    assert.deepEqual(
      drillChoices({ type: null, direction: "toTarget" }, remembered),
      { storedType: "gap-guard", remembered: "toTarget", both: false },
    );
  });

  it("opens the board on WORD STRIKE to the target language when five can be asked", () => {
    const { choice } = board(5);

    assert.equal(choice.type, "word-strike");
    assert.equal(choice.direction, "toTarget");
  });

  it("opens a deck under a drill's five on FLASHCARDS, still to the target language", () => {
    const { choice } = board(4);

    assert.equal(choice.type, "flashcards");
    assert.equal(choice.direction, "toTarget");
  });
});

describe("steppedDrill", () => {
  const drill = linkDrill("slips", null);

  it("lets go of the row the player stepped, and only that row", () => {
    const type = stepBoard(board(7), "type", 1);
    const direction = stepBoard(board(7), "direction", 1);

    assert.ok(type && direction);
    assert.deepEqual(steppedDrill(drill, type), {
      type: null,
      direction: "toTarget",
    });
    assert.deepEqual(steppedDrill(drill, direction), {
      type: "word-strike",
      direction: null,
    });
  });

  it("lets go of TYPE too at BOTH, which is Flashcards'", () => {
    assert.deepEqual(
      steppedDrill(drill, { row: "direction", direction: "both" }),
      { type: null, direction: null },
    );
  });

  it("keeps both at a step of any other row", () => {
    assert.deepEqual(steppedDrill(drill, { row: "size", size: 6 }), drill);
    assert.deepEqual(steppedDrill(drill, { row: "deck", set: "due" }), drill);
  });
});
