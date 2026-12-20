/**
 * Unit tests for the Japanese pack's number spelling (#990): each kind of
 * number prompt written out in kanji numerals, with the edge numbers.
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
  read(spellNumber({ kind: "price", amount, currency: "JPY" }).text);

const count = (n: number, word: string, counter: string) =>
  read(spellNumber({ kind: "count", count: n, word, counter }).text);

describe("spellNumber for a number", () => {
  it("writes 1 to 10 each as its own kanji", () => {
    assert.equal(sum(1, "たす", 2), "一 たす 二");
    assert.equal(sum(9, "ひく", 10), "九 ひく 十");
  });

  it("writes the tens with no 一 before 十", () => {
    assert.equal(sum(11, "たす", 20), "十一 たす 二十");
    assert.equal(sum(21, "ひく", 30), "二十一 ひく 三十");
    assert.equal(sum(99, "ひく", 45), "九十九 ひく 四十五");
  });

  it("writes hundreds and thousands with no 一 before 百 or 千", () => {
    assert.equal(price(100), "百円");
    assert.equal(price(110), "百十円");
    assert.equal(price(1_000), "千円");
    assert.equal(price(1_010), "千十円");
    assert.equal(price(2_300), "二千三百円");
  });

  it("writes 一 before 万", () => {
    assert.equal(price(10_000), "一万円");
  });
});

describe("spellNumber for a time", () => {
  it("writes 午前 or 午後, the hour and 時, then the minute and 分", () => {
    assert.equal(time(15, 45).text, "午後三時四十五分");
    assert.equal(time(15, 5).text, "午後三時五分");
    assert.equal(time(11, 59).text, "午前十一時五十九分");
    assert.equal(time(23, 59).text, "午後十一時五十九分");
  });

  it("writes a whole hour with no minutes", () => {
    assert.equal(time(9, 0).text, "午前九時");
    assert.equal(time(20, 0).text, "午後八時");
  });

  it("writes hours 0 and 12 as 零時", () => {
    assert.equal(time(0, 0).text, "午前零時");
    assert.equal(time(0, 30).text, "午前零時三十分");
    assert.equal(time(12, 0).text, "午後零時");
    assert.equal(time(12, 30).text, "午後零時三十分");
  });

  it("shows its boxes on the 24-hour clock, so 午前零時 is 00 and 午後零時 is 12", () => {
    assert.equal(time(0, 30).twelveHour, false);
    assert.equal(time(12, 30).twelveHour, false);
  });
});

describe("spellNumber for a date", () => {
  it("writes the month and 月, then the day and 日", () => {
    assert.equal(date(1, 1), "一月一日");
    assert.equal(date(12, 14), "十二月十四日");
    assert.equal(date(12, 31), "十二月三十一日");
  });

  it("is never on a 12-hour clock", () => {
    assert.equal(
      spellNumber({ kind: "date", month: 6, day: 6 }).twelveHour,
      false,
    );
  });
});

describe("spellNumber for a sum", () => {
  it("writes both numbers with the pack's word, spaced so a − never reads as 一", () => {
    assert.equal(sum(7, "たす", 5), "七 たす 五");
    assert.equal(sum(12, "ひく", 5), "十二 ひく 五");
    assert.equal(sum(20, "−", 11), "二十 − 十一");
  });
});

describe("spellNumber for a price", () => {
  it("writes the amount in kanji and 円", () => {
    assert.equal(price(105), "百五円");
    assert.equal(price(3_500), "三千五百円");
    assert.equal(price(9_990), "九千九百九十円");
  });
});

describe("spellNumber for a count", () => {
  it("writes the word, then the number and counter", () => {
    assert.equal(count(1, "学生", "人"), "学生一人");
    assert.equal(count(3, "猫", "匹"), "猫三匹");
    assert.equal(count(10, "本", "冊"), "本十冊");
    assert.equal(count(21, "学生", "人"), "学生二十一人");
    assert.equal(count(30, "卵", "個"), "卵三十個");
  });
});

describe("spellNumber's line breaks", () => {
  it("holds each unit together, so a line never breaks inside a number", () => {
    const spell = (prompt: Parameters<typeof spellNumber>[0]) =>
      spellNumber(prompt).text;

    assert.equal(
      spell({ kind: "time", hour: 23, minute: 59 }),
      units("午後", "十一時", "五十九分"),
    );
    assert.equal(
      spell({ kind: "date", month: 12, day: 14 }),
      units("十二月", "十四日"),
    );
    assert.equal(
      spell({ kind: "price", amount: 9_990, currency: "JPY" }),
      units("九千九百九十円"),
    );
    assert.equal(
      spell({ kind: "sum", a: 51, opWord: "ひく", b: 26 }),
      `${units("五十一")} ひく ${units("二十六")}`,
    );
    assert.equal(
      spell({ kind: "count", count: 21, word: "学生", counter: "人" }),
      units("学生", "二十一人"),
    );
  });
});
