/**
 * Unit tests for the Spanish pack's number spelling (#880): each kind of
 * number prompt written out as Spanish says it, with the edge numbers.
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
  it("says 1 to 30 as one word, with their accents", () => {
    assert.equal(sum(1, "más", 15), "uno más quince");
    assert.equal(sum(16, "más", 21), "dieciséis más veintiuno");
    assert.equal(sum(22, "más", 23), "veintidós más veintitrés");
    assert.equal(sum(26, "menos", 30), "veintiséis menos treinta");
  });

  it("says 31 to 99 with y, and 100 as cien", () => {
    assert.equal(sum(31, "más", 34), "treinta y uno más treinta y cuatro");
    assert.equal(sum(99, "menos", 100), "noventa y nueve menos cien");
    assert.equal(sum(40, "más", 50), "cuarenta más cincuenta");
  });
});

describe("spellNumber for a time", () => {
  it("says the hour on the 12-hour clock, the minutes with y and the part of day", () => {
    assert.deepEqual(time(15, 45), {
      text: "las tres y cuarenta y cinco de la tarde",
      twelveHour: true,
    });
    assert.equal(time(1, 5).text, "la una y cinco de la madrugada");
    assert.equal(
      time(5, 59).text,
      "las cinco y cincuenta y nueve de la madrugada",
    );
    assert.equal(time(23, 59).text, "las once y cincuenta y nueve de la noche");
    assert.equal(time(13, 21).text, "la una y veintiuno de la tarde");
  });

  it("says a whole hour with en punto", () => {
    assert.equal(time(0, 0).text, "las doce en punto de la noche");
    assert.equal(time(6, 0).text, "las seis en punto de la mañana");
    assert.equal(time(12, 0).text, "las doce en punto del mediodía");
    assert.equal(time(21, 0).text, "las nueve en punto de la noche");
  });

  it("says 15 minutes as y cuarto and 30 as y media, never with menos", () => {
    assert.equal(time(13, 15).text, "la una y cuarto de la tarde");
    assert.equal(time(12, 30).text, "las doce y media del mediodía");
    assert.equal(time(10, 45).text, "las diez y cuarenta y cinco de la mañana");
  });

  it("changes the part of day at 6:00, 12:00, 13:00 and 21:00", () => {
    assert.equal(
      time(11, 59).text,
      "las once y cincuenta y nueve de la mañana",
    );
    assert.equal(
      time(12, 59).text,
      "las doce y cincuenta y nueve del mediodía",
    );
    assert.equal(time(20, 59).text, "las ocho y cincuenta y nueve de la tarde");
    assert.equal(time(0, 59).text, "las doce y cincuenta y nueve de la noche");
    assert.equal(time(1, 0).text, "la una en punto de la madrugada");
  });
});

describe("spellNumber for a date", () => {
  it("says el, the day, de and the month in lower case", () => {
    assert.equal(date(12, 14), "el catorce de diciembre");
    assert.equal(date(1, 1), "el uno de enero");
    assert.equal(date(5, 31), "el treinta y uno de mayo");
    assert.equal(date(9, 21), "el veintiuno de septiembre");
    assert.equal(date(2, 16), "el dieciséis de febrero");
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
    assert.equal(sum(7, "más", 5), "siete más cinco");
    assert.equal(sum(12, "menos", 5), "doce menos cinco");
  });
});

describe("spellNumber for a price", () => {
  it("says euros, with un before the noun for a number ending in one", () => {
    assert.equal(price(1), "un euro");
    assert.equal(price(21), "veintiún euros");
    assert.equal(price(31), "treinta y un euros");
    assert.equal(price(91), "noventa y un euros");
  });

  it("says every other amount as it is", () => {
    assert.equal(price(11), "once euros");
    assert.equal(price(22), "veintidós euros");
    assert.equal(price(45), "cuarenta y cinco euros");
    assert.equal(price(100), "cien euros");
  });
});
