/**
 * Unit tests for a study deal's order and directions (#1090): the deck's
 * first card kept first under a shuffle, and each card's direction under
 * BOTH.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { DueCard } from "../../game/fsrs/dueCards.ts";
import { cardDirections, firstThenShuffled } from "./studyDeal.ts";

describe("firstThenShuffled", () => {
  it("keeps the first card first and shuffles the rest", () => {
    const reversed = () => 0;

    assert.deepEqual(firstThenShuffled(["a", "b", "c", "d"], reversed), [
      "a",
      "c",
      "d",
      "b",
    ]);
  });

  it("deals an empty deck as empty", () => {
    assert.deepEqual(firstThenShuffled([]), []);
  });
});

const due = (itemId: string, promptKind: DueCard["promptKind"]): DueCard => ({
  itemId,
  promptKind,
  recall: 0.5,
});

describe("cardDirections", () => {
  it("asks every card the session's one direction", () => {
    assert.deepEqual(
      [...cardDirections(["a", "b"], "toTarget", [])],
      [
        ["a", "toTarget"],
        ["b", "toTarget"],
      ],
    );
  });

  it("asks a card due both ways in its more at-risk direction under BOTH", () => {
    const cards = [
      due("a", "toBase"),
      due("b", "toTarget"),
      due("a", "toTarget"),
    ];

    assert.deepEqual(
      [...cardDirections(["a", "b"], "both", cards)],
      [
        ["a", "toBase"],
        ["b", "toTarget"],
      ],
    );
  });

  it("asks a card that isn't due a random direction under BOTH", () => {
    assert.deepEqual(
      [
        ...cardDirections(
          ["a", "b"],
          "both",
          [],
          (() => {
            const rolls = [0.1, 0.9];

            return () => rolls.shift() ?? 0;
          })(),
        ),
      ],
      [
        ["a", "toTarget"],
        ["b", "toBase"],
      ],
    );
  });
});
