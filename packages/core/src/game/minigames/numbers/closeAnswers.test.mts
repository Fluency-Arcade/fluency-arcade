/**
 * Unit tests for Numbers' close wrong answers (PICK): each kind's close
 * variants of the right answer.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { closeAnswers, type CloseRange } from "./closeAnswers.ts";
import { type NumberPrompt, PRICE_AMOUNTS } from "./numberPrompts.ts";

const EASY: CloseRange = {
  minuteStep: 15,
  sumMax: 20,
  countMax: 10,
  year: 2027,
  prices: PRICE_AMOUNTS,
};
const HARDER: CloseRange = {
  ...EASY,
  minuteStep: 1,
  sumMax: 100,
  countMax: 30,
};

/** The close answers to a prompt, in digits, sorted; times on the 24-hour clock. */
const close = (prompt: NumberPrompt, range: CloseRange = EASY) =>
  closeAnswers(prompt, false, range).sort();

describe("closeAnswers", () => {
  it("moves a time an hour or one or two minute steps either way", () => {
    assert.deepEqual(close({ kind: "time", hour: 14, minute: 30 }), [
      "1330",
      "1400",
      "1415",
      "1445",
      "1500",
      "1530",
    ]);
    assert.deepEqual(close({ kind: "time", hour: 14, minute: 30 }, HARDER), [
      "1330",
      "1428",
      "1429",
      "1431",
      "1432",
      "1530",
    ]);
  });

  it("wraps a time within the day", () => {
    assert.deepEqual(close({ kind: "time", hour: 23, minute: 45 }), [
      "0000",
      "0015",
      "0045",
      "2245",
      "2315",
      "2330",
    ]);
  });

  it("moves a date a day or two, or a month, always a real day of its year", () => {
    assert.deepEqual(close({ kind: "date", month: 12, day: 4 }), [
      "0212",
      "0312",
      "0401",
      "0411",
      "0512",
      "0612",
    ]);
    // There is no 31 February or 31 April.
    assert.deepEqual(close({ kind: "date", month: 3, day: 31 }), [
      "0104",
      "0204",
      "2903",
      "3003",
    ]);
    // Nothing before 1 January in its year.
    assert.deepEqual(close({ kind: "date", month: 1, day: 1 }), [
      "0102",
      "0112",
      "0201",
      "0301",
    ]);
  });

  it("moves a sum's result 1 or 10, swaps its digits, or takes the other operation", () => {
    assert.deepEqual(close({ kind: "sum", a: 12, op: "plus", b: 7 }, HARDER), [
      "18",
      "20",
      "29",
      "5",
      "9",
      "91",
    ]);
    // Never below 0, and nothing above 20 on the easy rules.
    assert.deepEqual(close({ kind: "sum", a: 12, op: "minus", b: 11 }), [
      "0",
      "11",
      "2",
    ]);
  });

  it("changes one digit of a price or swaps two, keeping its digits and steps", () => {
    // 1,200 won is 12 hundreds: its 1 can't be a 0, and 1,000 won is the least.
    assert.deepEqual(close({ kind: "price", amount: 1200, currency: "KRW" }), [
      "1000",
      "1100",
      "1300",
      "1400",
      "1500",
      "1600",
      "1700",
      "1800",
      "1900",
      "2100",
      "2200",
      "3200",
      "4200",
      "5200",
      "6200",
      "7200",
      "8200",
      "9200",
    ]);
    // Nothing above 50,000 won.
    assert.ok(
      close({ kind: "price", amount: 45_000, currency: "KRW" }).every(
        (p) => Number(p) <= 50_000,
      ),
    );
  });

  it("changes a price's one non-zero digit", () => {
    assert.deepEqual(close({ kind: "price", amount: 5000, currency: "KRW" }), [
      "1000",
      "2000",
      "3000",
      "4000",
      "6000",
      "7000",
      "8000",
      "9000",
    ]);
  });

  it("moves a count 1 or 2, within its range", () => {
    const count = (n: number): NumberPrompt => ({
      kind: "count",
      count: n,
      itemId: "w",
      counter: "c",
    });

    assert.deepEqual(close(count(5)), ["3", "4", "6", "7"]);
    assert.deepEqual(close(count(1)), ["2", "3"]);
    assert.deepEqual(close(count(10)), ["8", "9"]);
    assert.deepEqual(close(count(10), HARDER), ["11", "12", "8", "9"]);
  });
});
