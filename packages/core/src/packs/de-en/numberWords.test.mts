/**
 * Unit tests for the German pack's number spelling (#1208): each kind of
 * number prompt written out as German says it, with the edge numbers.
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
  it("says 0 to 12 as their own words, eins for 1", () => {
    assert.equal(sum(0, "plus", 1), "null plus eins");
    assert.equal(sum(11, "minus", 12), "elf minus zwölf");
  });

  it("says the teens with zehn, sechzehn and siebzehn short", () => {
    assert.equal(sum(13, "plus", 16), "dreizehn plus sechzehn");
    assert.equal(sum(17, "minus", 19), "siebzehn minus neunzehn");
  });

  it("says the tens with dreißig, sechzig and siebzig", () => {
    assert.equal(sum(20, "plus", 30), "zwanzig plus dreißig");
    assert.equal(sum(60, "minus", 70), "sechzig minus siebzig");
  });

  it("says the unit, und, then the tens as one word, ein for 1", () => {
    assert.equal(sum(21, "plus", 37), "einundzwanzig plus siebenunddreißig");
    assert.equal(sum(99, "minus", 66), "neunundneunzig minus sechsundsechzig");
    assert.equal(sum(71, "minus", 77), "einundsiebzig minus siebenundsiebzig");
  });

  it("says 100 as hundert", () => {
    assert.equal(sum(100, "minus", 1), "hundert minus eins");
  });
});

describe("spellNumber for a time", () => {
  it("says the hour on the 24-hour clock, Uhr, then the minutes", () => {
    assert.deepEqual(time(15, 45), {
      text: "fünfzehn Uhr fünfundvierzig",
      twelveHour: false,
    });
    assert.equal(time(23, 59).text, "dreiundzwanzig Uhr neunundfünfzig");
    assert.equal(time(21, 21).text, "einundzwanzig Uhr einundzwanzig");
  });

  it("says a whole hour as the hour and Uhr", () => {
    assert.equal(time(9, 0).text, "neun Uhr");
    assert.equal(time(12, 0).text, "zwölf Uhr");
  });

  it("says one o'clock as ein Uhr and a minute of one as eins", () => {
    assert.equal(time(1, 1).text, "ein Uhr eins");
    assert.equal(time(1, 0).text, "ein Uhr");
  });

  it("says hour 0 as null Uhr, never Mitternacht", () => {
    assert.equal(time(0, 0).text, "null Uhr");
    assert.equal(time(0, 30).text, "null Uhr dreißig");
  });

  it("says 15, 30 and 45 minutes as numbers, never Viertel or halb", () => {
    assert.equal(time(10, 15).text, "zehn Uhr fünfzehn");
    assert.equal(time(10, 30).text, "zehn Uhr dreißig");
    assert.equal(time(10, 45).text, "zehn Uhr fünfundvierzig");
  });
});

describe("spellNumber for a date", () => {
  it("says der, the ordinal and the month", () => {
    assert.equal(date(1, 1), "der erste Januar");
    assert.equal(date(3, 3), "der dritte März");
    assert.equal(date(7, 7), "der siebte Juli");
    assert.equal(date(8, 8), "der achte August");
    assert.equal(date(12, 14), "der vierzehnte Dezember");
  });

  it("adds te up to 19 and ste from 20", () => {
    assert.equal(date(2, 16), "der sechzehnte Februar");
    assert.equal(date(4, 19), "der neunzehnte April");
    assert.equal(date(6, 20), "der zwanzigste Juni");
    assert.equal(date(10, 21), "der einundzwanzigste Oktober");
    assert.equal(date(5, 31), "der einunddreißigste Mai");
  });

  it("is never on a 12-hour clock", () => {
    assert.equal(
      spellNumber({ kind: "date", month: 9, day: 2 }).twelveHour,
      false,
    );
  });
});

describe("spellNumber for a price", () => {
  it("says Euro whatever the amount, ein for one", () => {
    assert.equal(price(1), "ein Euro");
    assert.equal(price(2), "zwei Euro");
    assert.equal(price(21), "einundzwanzig Euro");
    assert.equal(price(100), "hundert Euro");
  });
});
