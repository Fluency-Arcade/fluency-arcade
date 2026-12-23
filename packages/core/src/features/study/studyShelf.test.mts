/**
 * Unit tests for the study screen's DUE decks (#764).
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { AnswerRow } from "../../game/fsrs/dueCards.ts";
import { dueDecks, wordbookItemCount } from "./studyShelf.ts";

const now = new Date("2026-12-14T12:00:00Z");
const row = (
  itemId: string,
  promptKind: AnswerRow["promptKind"],
  outcome: AnswerRow["outcome"],
  iso: string,
): AnswerRow => ({
  itemId,
  promptKind,
  outcome,
  at: new Date(iso),
  answerBy: null,
});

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
    // Right once 3 days ago: its recall falls under 90% this afternoon, so tomorrow (#1246).
    // Right on two days in a row: back on the 19th, so not.
    const decks = dueDecks(
      [
        row("a", "toBase", "correct", "2026-12-11T13:00:00Z"),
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

describe("wordbookItemCount", () => {
  it("counts an item answered only in Gap Guard, though it has no word card", () => {
    const rows = [row("a", "gap", "wrong", "2026-12-14T11:00:00Z")];

    assert.equal(dueDecks(rows, now).toTarget.cards, 0);
    assert.equal(dueDecks(rows, now).toBase.cards, 0);
    assert.equal(wordbookItemCount(rows), 1);
  });

  it("counts an item answered only on a match board", () => {
    assert.equal(
      wordbookItemCount([
        row("a", "matchToTarget", "correct", "2026-12-14T11:00:00Z"),
        row("b", "matchToBase", "wrong", "2026-12-14T11:00:00Z"),
      ]),
      2,
    );
  });

  it("counts each item once, and leaves out one only typed", () => {
    assert.equal(
      wordbookItemCount([
        row("a", "toTarget", "correct", "2026-12-13T11:00:00Z"),
        row("a", "gap", "wrong", "2026-12-14T11:00:00Z"),
        row("b", "typing", "correct", "2026-12-14T11:00:00Z"),
      ]),
      1,
    );
  });

  it("is 0 for a brand-new account", () => {
    assert.equal(wordbookItemCount([]), 0);
  });
});
