/**
 * Unit tests for the Chinese pack's number spelling (#991): each kind of
 * number prompt written out in simplified Chinese numerals, with the edge
 * numbers.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { spellNumber } from "./numberWords.ts";

/** U+2060 WORD JOINER: holds a unit's characters together on one line. */
const JOIN = "\u2060";

/** The text as read, without the joiners. */
const read = (text: string) => text.replaceAll(JOIN, "");

/** Units as written: each held together, a line free to break only between them. */
const units = (...parts: string[]) =>
  parts.map((part) => Array.from(part).join(JOIN)).join("");

const time = (hour: number, minute: number) => {
  const said = spellNumber({ kind: "time", hour, minute });

  return { ...said, text: read(said.text) };
};

const date = (month: number, day: number) =>
  read(spellNumber({ kind: "date", month, day }).text);

const sum = (a: number, op: string, b: number) =>
  read(spellNumber({ kind: "sum", a, opWord: op, b }).text);

const price = (amount: number) =>
  read(spellNumber({ kind: "price", amount, currency: "CNY" }).text);

const count = (n: number, word: string, counter: string) =>
  read(spellNumber({ kind: "count", count: n, word, counter }).text);

describe("spellNumber for a number", () => {
  it("writes 1, 2 and 10 each as its own numeral, 二 with no measure word", () => {
    assert.equal(sum(1, "加", 2), "一 加 二");
    assert.equal(sum(10, "减", 2), "十 减 二");
  });

  it("writes 十 alone at the start and 二 inside a number", () => {
    assert.equal(sum(12, "加", 15), "十二 加 十五");
    assert.equal(sum(20, "减", 22), "二十 减 二十二");
  });

  it("writes 一十 inside a bigger number and 零 for a gap", () => {
    assert.equal(price(100), "一百元");
    assert.equal(price(105), "一百零五元");
    assert.equal(price(110), "一百一十元");
    assert.equal(price(115), "一百一十五元");
    assert.equal(price(308), "三百零八元");
  });

  it("writes 两 for 2 before a measure word or 百 at the start", () => {
    assert.equal(price(1), "一元");
    assert.equal(price(2), "两元");
    assert.equal(price(15), "十五元");
    assert.equal(price(200), "两百元");
    assert.equal(price(222), "两百二十二元");
    assert.equal(price(499), "四百九十九元");
    assert.equal(price(500), "五百元");
  });
});

describe("spellNumber for a time", () => {
  it("writes the part of day, the hour and 点, then the minutes and 分", () => {
    assert.equal(time(15, 45).text, "下午三点四十五分");
    assert.equal(time(9, 0).text, "上午九点");
    assert.equal(time(15, 5).text, "下午三点零五分");
  });

  it("names the part of day at each edge", () => {
    assert.equal(time(0, 0).text, "凌晨零点");
    assert.equal(time(0, 30).text, "凌晨零点三十分");
    assert.equal(time(2, 0).text, "凌晨两点");
    assert.equal(time(5, 59).text, "凌晨五点五十九分");
    assert.equal(time(6, 0).text, "上午六点");
    assert.equal(time(12, 0).text, "中午十二点");
    assert.equal(time(12, 5).text, "中午十二点零五分");
    assert.equal(time(13, 0).text, "下午一点");
    assert.equal(time(18, 0).text, "晚上六点");
    assert.equal(time(23, 59).text, "晚上十一点五十九分");
  });

  it("shows its boxes on the 24-hour clock, so 零点 is 00 and 中午十二点 is 12", () => {
    assert.equal(time(0, 30).twelveHour, false);
    assert.equal(time(12, 30).twelveHour, false);
  });
});

describe("spellNumber for a date", () => {
  it("writes the month and 月, then the day and 日, with 二", () => {
    assert.equal(date(1, 1), "一月一日");
    assert.equal(date(2, 2), "二月二日");
    assert.equal(date(12, 14), "十二月十四日");
    assert.equal(date(12, 31), "十二月三十一日");
  });
});

describe("spellNumber for a sum", () => {
  it("writes both numbers with the pack's word, spaced so a − never reads as 一", () => {
    assert.equal(sum(7, "加", 5), "七 加 五");
    assert.equal(sum(12, "减", 5), "十二 减 五");
    assert.equal(sum(20, "−", 11), "二十 − 十一");
  });
});

describe("spellNumber for a count", () => {
  it("writes the number and counter, then the word, with 两 for 2", () => {
    assert.equal(count(1, "苹果", "个"), "一个苹果");
    assert.equal(count(2, "猫", "只"), "两只猫");
    assert.equal(count(3, "苹果", "个"), "三个苹果");
    assert.equal(count(12, "书", "本"), "十二本书");
    assert.equal(count(20, "狗", "只"), "二十只狗");
    assert.equal(count(22, "学生", "个"), "二十二个学生");
    assert.equal(count(30, "人", "个"), "三十个人");
  });
});

describe("spellNumber's line breaks", () => {
  it("holds each unit together, so a line never breaks inside a number", () => {
    const spell = (prompt: Parameters<typeof spellNumber>[0]) =>
      spellNumber(prompt).text;

    assert.equal(
      spell({ kind: "time", hour: 23, minute: 59 }),
      units("晚上", "十一点", "五十九分"),
    );
    assert.equal(
      spell({ kind: "date", month: 12, day: 14 }),
      units("十二月", "十四日"),
    );
    assert.equal(
      spell({ kind: "price", amount: 499, currency: "CNY" }),
      units("四百九十九元"),
    );
    assert.equal(
      spell({ kind: "sum", a: 51, opWord: "减", b: 26 }),
      `${units("五十一")} 减 ${units("二十六")}`,
    );
    assert.equal(
      spell({ kind: "count", count: 22, word: "学生", counter: "个" }),
      units("二十二个", "学生"),
    );
  });
});
