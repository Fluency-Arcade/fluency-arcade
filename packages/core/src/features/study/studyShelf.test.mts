/**
 * Unit tests for the study screen's DUE decks (#764).
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { AnswerRow } from "../../game/fsrs/dueCards.ts";
import { dueDecks } from "./studyShelf.ts";

const now = new Date("2026-12-14T12:00:00Z");
const row = (
  itemId: string,
  promptKind: AnswerRow["promptKind"],
  outcome: AnswerRow["outcome"],
  iso: string,
): AnswerRow => ({ itemId, promptKind, outcome, at: new Date(iso) });

describe("dueDecks", () => {
  it("splits the due cards by direction, most at risk first", () => {
    const decks = dueDecks(
      [
        row("a", "toBase", "wrong", "2026-12-14T11:00:00Z"),
        row("b", "toBase", "correct", "2026-11-01T11:00:00Z"),
        row("c", "toTarget", "wrong", "2026-12-14T11:00:00Z"),
        row("d", "gap", "wrong", "2026-12-14T11:00:00Z"),
      ],
      now,
    );

    assert.deepEqual(decks.toBase.due, ["a", "b"]);
    assert.deepEqual(decks.toTarget.due, ["c"]);
    assert.equal(decks.toBase.cards, 2);
    assert.equal(decks.toTarget.cards, 1);
  });

  it("counts the cards in each direction not due now that come due by this time tomorrow", () => {
    // Right once 5 minutes ago: FSRS's learning step brings it back in 10, so tomorrow.
    // Right on two days in a row: back on the 19th, so not.
    const decks = dueDecks(
      [
        row("a", "toBase", "correct", "2026-12-14T11:55:00Z"),
        row("b", "toBase", "correct", "2026-12-11T12:00:00Z"),
        row("b", "toBase", "correct", "2026-12-12T12:00:00Z"),
        row("c", "toBase", "wrong", "2026-12-14T11:00:00Z"),
      ],
      now,
    );

    assert.deepEqual(decks.toBase.due, ["c"]);
    assert.equal(decks.toBase.tomorrow, 1);
    assert.equal(decks.toTarget.tomorrow, 0);
  });
});
