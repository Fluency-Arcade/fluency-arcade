/**
 * Unit tests for the English course's number spelling (#402): each kind of
 * number prompt written out as English says it, with the edge numbers.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { spellNumber } from "./numberWords.ts";

const time = (hour: number, minute: number) =>
  spellNumber({ kind: "time", hour, minute });

const date = (month: number, day: number) =>
  spellNumber({ kind: "date", month, day }).text;

const sum = (a: number, op: string, b: number) =>
  spellNumber({ kind: "sum", a, opWord: op, b }).text;

describe("spellNumber for a number", () => {
  it("says 1 to 19 as one word", () => {
    assert.equal(sum(1, "plus", 11), "one plus eleven");
    assert.equal(sum(12, "plus", 13), "twelve plus thirteen");
    assert.equal(sum(15, "minus", 19), "fifteen minus nineteen");
  });

  it("joins the tens and the unit with a hyphen, and says 100 as one hundred", () => {
    assert.equal(sum(20, "plus", 21), "twenty plus twenty-one");
    assert.equal(sum(45, "minus", 99), "forty-five minus ninety-nine");
    assert.equal(sum(80, "plus", 100), "eighty plus one hundred");
  });
});

describe("spellNumber for a time", () => {
  it("says the hour on the 12-hour clock, then the minutes and the part of day", () => {
    assert.deepEqual(time(15, 45), {
      text: "three forty-five in the afternoon",
      twelveHour: true,
    });
    assert.equal(time(9, 30).text, "nine thirty in the morning");
    assert.equal(time(19, 12).text, "seven twelve in the evening");
    assert.equal(time(23, 59).text, "eleven fifty-nine at night");
    assert.equal(time(0, 15).text, "twelve fifteen at night");
    assert.equal(time(12, 30).text, "twelve thirty in the afternoon");
  });

  it("says a minute below 10 with oh", () => {
    assert.equal(time(1, 5).text, "one oh five in the morning");
    assert.equal(time(14, 9).text, "two oh nine in the afternoon");
  });

  it("says a whole hour with o'clock, and 0:00 and 12:00 as midnight and noon", () => {
    assert.equal(time(6, 0).text, "six o'clock in the morning");
    assert.equal(time(18, 0).text, "six o'clock in the evening");
    assert.equal(time(21, 0).text, "nine o'clock at night");
    assert.equal(time(0, 0).text, "midnight");
    assert.equal(time(12, 0).text, "noon");
  });
});

describe("spellNumber for a date", () => {
  it("says the day as an ordinal before the month", () => {
    assert.equal(date(12, 14), "the fourteenth of December");
    assert.equal(date(1, 1), "the first of January");
    assert.equal(date(3, 2), "the second of March");
    assert.equal(date(5, 3), "the third of May");
    assert.equal(date(8, 12), "the twelfth of August");
    assert.equal(date(6, 20), "the twentieth of June");
    assert.equal(date(10, 22), "the twenty-second of October");
    assert.equal(date(7, 31), "the thirty-first of July");
    assert.equal(date(2, 29), "the twenty-ninth of February");
    assert.equal(date(9, 5), "the fifth of September");
    assert.equal(date(11, 8), "the eighth of November");
    assert.equal(date(4, 30), "the thirtieth of April");
  });

  it("is not written on the 12-hour clock", () => {
    assert.equal(
      spellNumber({ kind: "date", month: 1, day: 1 }).twelveHour,
      false,
    );
  });
});

describe("spellNumber for what the course can't say", () => {
  it("throws for a price or a count, which the course has no currency or counters for", () => {
    assert.throws(() =>
      spellNumber({ kind: "price", amount: 5, currency: "EUR" }),
    );
    assert.throws(() =>
      spellNumber({ kind: "count", count: 3, word: "apple", counter: "" }),
    );
  });
});
