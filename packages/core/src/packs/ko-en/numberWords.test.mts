/**
 * Unit tests for the Korean pack's number spelling (#878): each kind of
 * number prompt written out as Korean says it, with the edge numbers.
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

const price = (amount: number) =>
  spellNumber({ kind: "price", amount, currency: "KRW" }).text;

const count = (n: number, word = "사과", counter = "개") =>
  spellNumber({ kind: "count", count: n, word, counter }).text;

describe("spellNumber for a time", () => {
  it("says the hour in native numbers and the minute in Sino-Korean, on the 12-hour clock", () => {
    assert.deepEqual(time(15, 45), {
      text: "오후 세 시 사십오 분",
      twelveHour: true,
    });
    assert.equal(time(1, 1).text, "오전 한 시 일 분");
    assert.equal(time(10, 10).text, "오전 열 시 십 분");
    assert.equal(time(11, 20).text, "오전 열한 시 이십 분");
    assert.equal(time(23, 59).text, "오후 열한 시 오십구 분");
    assert.equal(time(14, 6).text, "오후 두 시 육 분");
    assert.equal(time(16, 30).text, "오후 네 시 삼십 분");
  });

  it("says a whole hour with no minutes", () => {
    assert.equal(time(15, 0).text, "오후 세 시");
    assert.equal(time(8, 0).text, "오전 여덟 시");
  });

  it("says noon as 오후 열두 시 and midnight as 오전 열두 시", () => {
    assert.equal(time(12, 0).text, "오후 열두 시");
    assert.equal(time(0, 0).text, "오전 열두 시");
    assert.equal(time(0, 15).text, "오전 열두 시 십오 분");
  });
});

describe("spellNumber for a date", () => {
  it("says the month and day in Sino-Korean", () => {
    assert.equal(date(12, 14), "십이월 십사일");
    assert.equal(date(1, 31), "일월 삼십일일");
    assert.equal(date(11, 20), "십일월 이십일");
    assert.equal(date(2, 11), "이월 십일일");
    assert.equal(date(3, 1), "삼월 일일");
  });

  it("says June as 유월 and October as 시월", () => {
    assert.equal(date(6, 1), "유월 일일");
    assert.equal(date(10, 10), "시월 십일");
  });

  it("is never on a 12-hour clock", () => {
    assert.equal(
      spellNumber({ kind: "date", month: 6, day: 6 }).twelveHour,
      false,
    );
  });
});

describe("spellNumber for a sum", () => {
  it("says both numbers in Sino-Korean with the pack's word", () => {
    const sum = (a: number, op: string, b: number) =>
      spellNumber({ kind: "sum", a, opWord: op, b }).text;

    assert.equal(sum(7, "더하기", 5), "칠 더하기 오");
    assert.equal(sum(12, "빼기", 5), "십이 빼기 오");
    assert.equal(sum(10, "더하기", 11), "십 더하기 십일");
    assert.equal(sum(20, "빼기", 1), "이십 빼기 일");
    assert.equal(sum(99, "빼기", 98), "구십구 빼기 구십팔");
    assert.equal(sum(30, "더하기", 21), "삼십 더하기 이십일");
  });
});

describe("spellNumber for a price", () => {
  it("says won in Sino-Korean, with no 일 before 십, 백, 천 or 만", () => {
    assert.equal(price(1000), "천 원");
    assert.equal(price(1100), "천백 원");
    assert.equal(price(9900), "구천구백 원");
    assert.equal(price(10_000), "만 원");
    assert.equal(price(50_000), "오만 원");
  });

  it("spaces the number by 만 units", () => {
    assert.equal(price(32_500), "삼만 이천오백 원");
    assert.equal(price(11_000), "만 천 원");
    assert.equal(price(20_100), "이만 백 원");
    assert.equal(price(49_900), "사만 구천구백 원");
  });
});

describe("spellNumber for a count", () => {
  it("says the word, the number in native Korean before a counter, then the counter", () => {
    assert.equal(count(1), "사과 한 개");
    assert.equal(count(2), "사과 두 개");
    assert.equal(count(3), "사과 세 개");
    assert.equal(count(4), "사과 네 개");
    assert.equal(count(5), "사과 다섯 개");
    assert.equal(count(9, "고양이", "마리"), "고양이 아홉 마리");
  });

  it("says 10, 11, 20, 21 and 30 in their forms before a counter", () => {
    assert.equal(count(10), "사과 열 개");
    assert.equal(count(11), "사과 열한 개");
    assert.equal(count(20), "사과 스무 개");
    assert.equal(count(21), "사과 스물한 개");
    assert.equal(count(22, "친구", "명"), "친구 스물두 명");
    assert.equal(count(30), "사과 서른 개");
  });
});
