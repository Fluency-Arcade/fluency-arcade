/**
 * Unit tests for the Polish pack's number spelling (#989): each kind of
 * number prompt written out as Polish says it, with the edge numbers.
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
  spellNumber({ kind: "price", amount, currency: "PLN" }).text;

describe("spellNumber for a number", () => {
  it("says 1 to 19 each as its own word", () => {
    assert.equal(sum(1, "plus", 2), "jeden plus dwa");
    assert.equal(sum(4, "plus", 5), "cztery plus pięć");
    assert.equal(sum(11, "minus", 12), "jedenaście minus dwanaście");
    assert.equal(sum(14, "minus", 19), "czternaście minus dziewiętnaście");
  });

  it("says the tens, then the unit", () => {
    assert.equal(sum(20, "plus", 21), "dwadzieścia plus dwadzieścia jeden");
    assert.equal(sum(22, "plus", 25), "dwadzieścia dwa plus dwadzieścia pięć");
    assert.equal(
      sum(97, "minus", 50),
      "dziewięćdziesiąt siedem minus pięćdziesiąt",
    );
  });

  it("says the hundreds up to 400, then the rest", () => {
    assert.equal(sum(100, "minus", 112), "sto minus sto dwanaście");
    assert.equal(sum(122, "plus", 200), "sto dwadzieścia dwa plus dwieście");
    assert.equal(sum(300, "plus", 400), "trzysta plus czterysta");
    assert.equal(
      sum(399, "minus", 1),
      "trzysta dziewięćdziesiąt dziewięć minus jeden",
    );
  });
});

describe("spellNumber for a time", () => {
  it("says the hour as a feminine ordinal on the 24-hour clock, then the minutes", () => {
    assert.deepEqual(time(15, 45), {
      text: "piętnasta czterdzieści pięć",
      twelveHour: false,
    });
    assert.equal(time(23, 59).text, "dwudziesta trzecia pięćdziesiąt dziewięć");
    assert.equal(time(1, 10).text, "pierwsza dziesięć");
    assert.equal(time(2, 30).text, "druga trzydzieści");
    assert.equal(time(21, 21).text, "dwudziesta pierwsza dwadzieścia jeden");
  });

  it("says minutes 1 to 9 with zero", () => {
    assert.equal(time(1, 5).text, "pierwsza zero pięć");
    assert.equal(time(15, 1).text, "piętnasta zero jeden");
  });

  it("says a whole hour as the ordinal alone", () => {
    assert.equal(time(12, 0).text, "dwunasta");
    assert.equal(time(15, 0).text, "piętnasta");
    assert.equal(time(20, 0).text, "dwudziesta");
  });

  it("says hour 0 as zero, and 0:00 as północ", () => {
    assert.equal(time(0, 30).text, "zero trzydzieści");
    assert.equal(time(0, 5).text, "zero zero pięć");
    assert.equal(time(0, 0).text, "północ");
  });
});

describe("spellNumber for a date", () => {
  it("says the day as a masculine ordinal and the month in the genitive", () => {
    assert.equal(date(1, 1), "pierwszy stycznia");
    assert.equal(date(2, 2), "drugi lutego");
    assert.equal(date(12, 14), "czternasty grudnia");
    assert.equal(date(9, 22), "dwudziesty drugi września");
    assert.equal(date(5, 31), "trzydziesty pierwszy maja");
    assert.equal(date(3, 30), "trzydziesty marca");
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
    assert.equal(sum(7, "plus", 5), "siedem plus pięć");
    assert.equal(sum(12, "minus", 5), "dwanaście minus pięć");
  });
});

describe("spellNumber for a price", () => {
  it("says złoty for one", () => {
    assert.equal(price(1), "jeden złoty");
  });

  it("says złote after 2 to 4, and after 22 to 24, 32 to 34 and on", () => {
    assert.equal(price(2), "dwa złote");
    assert.equal(price(4), "cztery złote");
    assert.equal(price(22), "dwadzieścia dwa złote");
    assert.equal(price(122), "sto dwadzieścia dwa złote");
    assert.equal(price(123), "sto dwadzieścia trzy złote");
  });

  it("says złotych after 5 to 21, the teens and everything else", () => {
    assert.equal(price(5), "pięć złotych");
    assert.equal(price(12), "dwanaście złotych");
    assert.equal(price(21), "dwadzieścia jeden złotych");
    assert.equal(price(25), "dwadzieścia pięć złotych");
    assert.equal(price(112), "sto dwanaście złotych");
    assert.equal(price(100), "sto złotych");
    assert.equal(price(400), "czterysta złotych");
  });
});
