/**
 * Unit tests for the French pack's number spelling (#988): each kind of
 * number prompt written out as French says it, with the edge numbers.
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

const price = (amount: number) =>
  spellNumber({ kind: "price", amount, currency: "EUR" }).text;

describe("spellNumber for a number", () => {
  it("says 1 to 16 as one word and 17 to 19 with dix", () => {
    assert.equal(sum(1, "plus", 16), "un plus seize");
    assert.equal(sum(17, "moins", 11), "dix-sept moins onze");
  });

  it("says the tens' one with et and every other unit with a hyphen", () => {
    assert.equal(sum(21, "plus", 22), "vingt et un plus vingt-deux");
    assert.equal(sum(61, "moins", 32), "soixante et un moins trente-deux");
  });

  it("says 70 to 79 as soixante and the teens", () => {
    assert.equal(sum(70, "plus", 71), "soixante-dix plus soixante et onze");
    assert.equal(
      sum(77, "moins", 79),
      "soixante-dix-sept moins soixante-dix-neuf",
    );
  });

  it("says 80 to 99 as quatre-vingt, with its s only at the end", () => {
    assert.equal(sum(80, "plus", 81), "quatre-vingts plus quatre-vingt-un");
    assert.equal(
      sum(90, "moins", 91),
      "quatre-vingt-dix moins quatre-vingt-onze",
    );
    assert.equal(sum(99, "moins", 100), "quatre-vingt-dix-neuf moins cent");
  });
});

describe("spellNumber for a time", () => {
  it("says the hour on the 24-hour clock, heures, then the minutes", () => {
    assert.deepEqual(time(15, 45), {
      text: "quinze heures quarante-cinq",
      twelveHour: false,
    });
    assert.equal(time(9, 0).text, "neuf heures");
    assert.equal(time(21, 30).text, "vingt et une heures trente");
    assert.equal(time(23, 59).text, "vingt-trois heures cinquante-neuf");
  });

  it("says one o'clock and a minute ending in one with une", () => {
    assert.equal(time(1, 5).text, "une heure cinq");
    assert.equal(time(1, 1).text, "une heure une");
    assert.equal(time(15, 1).text, "quinze heures une");
    assert.equal(time(15, 21).text, "quinze heures vingt et une");
    assert.equal(time(21, 0).text, "vingt et une heures");
  });

  it("says 12 as midi and 0 as minuit", () => {
    assert.equal(time(12, 0).text, "midi");
    assert.equal(time(12, 20).text, "midi vingt");
    assert.equal(time(12, 21).text, "midi vingt et une");
    assert.equal(time(0, 0).text, "minuit");
    assert.equal(time(0, 5).text, "minuit cinq");
  });

  it("says 15, 30 and 45 minutes as numbers, never et quart, et demie or moins le quart", () => {
    assert.equal(time(10, 15).text, "dix heures quinze");
    assert.equal(time(10, 30).text, "dix heures trente");
    assert.equal(time(10, 45).text, "dix heures quarante-cinq");
  });
});

describe("spellNumber for a date", () => {
  it("says le, the day and the month in lower case", () => {
    assert.equal(date(12, 14), "le quatorze décembre");
    assert.equal(date(5, 31), "le trente et un mai");
    assert.equal(date(8, 21), "le vingt et un août");
    assert.equal(date(2, 16), "le seize février");
  });

  it("says the 1st as le premier", () => {
    assert.equal(date(1, 1), "le premier janvier");
  });

  it("is never on a 12-hour clock", () => {
    assert.equal(
      spellNumber({ kind: "date", month: 6, day: 6 }).twelveHour,
      false,
    );
  });
});

describe("spellNumber for a sum", () => {
  it("says both numbers with the pack's word", () => {
    assert.equal(sum(7, "plus", 5), "sept plus cinq");
    assert.equal(sum(12, "moins", 5), "douze moins cinq");
  });
});

describe("spellNumber for a price", () => {
  it("says euros, euro for one", () => {
    assert.equal(price(1), "un euro");
    assert.equal(price(21), "vingt et un euros");
    assert.equal(price(80), "quatre-vingts euros");
    assert.equal(price(81), "quatre-vingt-un euros");
    assert.equal(price(97), "quatre-vingt-dix-sept euros");
    assert.equal(price(100), "cent euros");
  });
});
