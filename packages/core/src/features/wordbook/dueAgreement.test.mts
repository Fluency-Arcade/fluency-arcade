/**
 * Unit tests that the Wordbook's LEARNING "back in", the due-tomorrow
 * counts and DUE read one due time (#1246, ADR 0039): when a card's recall
 * chance falls under 90%, for a picked word as for a typed one.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { AnswerRow } from "../../game/fsrs/dueCards.ts";
import type { AnswerBy, Reason } from "../../game/types.ts";
import { dueDecks } from "../study/studyShelf.ts";
import { dueForecast } from "./dueForecast.ts";
import { labelItems } from "./wordbookLabels.ts";

const HOUR = 3_600_000;
const start = Date.UTC(2026, 11, 1, 9);
const answer = (
  days: number,
  outcome: Reason,
  answerBy: AnswerBy,
): AnswerRow => ({
  itemId: "w1",
  promptKind: "toTarget",
  outcome,
  answerBy,
  at: new Date(start + days * 24 * HOUR),
});

/** The first hour after the last answer at which the item is DUE. */
function dueFrom(rows: readonly AnswerRow[]): number {
  const last = Math.max(...rows.map((r) => r.at.getTime()));

  for (let t = last + HOUR; ; t += HOUR) {
    if (labelItems(rows, new Date(t))[0].label.label === "due") {
      return t;
    }
  }
}

/** Every hour from the last answer until it is DUE: LEARNING's due time and both tomorrow counts agree with DUE. */
function assertAgree(rows: readonly AnswerRow[]) {
  const last = Math.max(...rows.map((r) => r.at.getTime()));
  const dueAt = dueFrom(rows);

  for (let t = last + HOUR; t < dueAt; t += HOUR) {
    const now = new Date(t);
    const [item] = labelItems(rows, now);
    const tomorrow = dueAt - t <= 24 * HOUR ? 1 : 0;

    assert.ok(
      Math.abs(item.nextDue.getTime() - dueAt) <= HOUR,
      `next due ${item.nextDue.toISOString()}, DUE from ${new Date(dueAt).toISOString()}`,
    );

    if (item.label.label === "learning") {
      assert.ok(Math.abs(item.label.due.getTime() - dueAt) <= HOUR);
    }

    assert.equal(
      dueForecast([item], now).tomorrow,
      tomorrow,
      now.toISOString(),
    );
    assert.equal(dueDecks(rows, now).toTarget.tomorrow, tomorrow);
  }
}

describe("a card's due time", () => {
  it("agrees with DUE for a word only ever picked", () => {
    const rows = [
      answer(0, "correct", "pick"),
      answer(2, "correct", "pick"),
      answer(7, "correct", "pick"),
    ];

    assertAgree(rows);
    assert.ok(dueFrom(rows) > rows[2].at.getTime() + 2 * 24 * HOUR);
  });

  it("agrees with DUE for a word typed right once", () => {
    assertAgree([answer(0, "correct", "type")]);
  });

  it("is DUE straight after a miss, and counts as due, not tomorrow", () => {
    const rows = [answer(0, "correct", "type"), answer(3, "wrong", "pick")];
    const now = new Date(rows[1].at.getTime() + HOUR);
    const [item] = labelItems(rows, now);

    assert.equal(item.label.label, "due");
    assert.deepEqual(dueForecast([item], now), { due: 1, tomorrow: 0 });
    assert.equal(dueDecks(rows, now).toTarget.tomorrow, 0);
  });
});
