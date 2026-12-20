/**
 * The Chinese pack's number spelling (#991, ADR 0034): a number prompt
 * written out in simplified Chinese numerals, 下午三点四十五分, 十二月十四日,
 * 七 加 五, 一百零五元, 两只猫. Hand-written because no platform spells
 * numbers out (`Intl` has no spell-out) and core must stay Hermes-safe: plain
 * string code from the prompt's fields.
 */
import type {
  SpellablePrompt,
  SpellNumber,
} from "../../game/minigames/numbers/spelling.ts";

/** Chinese digits 0–9. */
const DIGITS = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九"];

/** A four-digit number's places, thousands first. */
const PLACES = ["千", "百", "十", ""];

/**
 * One to 9,999 in Chinese numerals: 十 alone at the start (十五) but 一十
 * inside a bigger number (一百一十五), one 零 for a gap (一百零五, 一千零五),
 * and 两 for a 2 before 百 or 千 at the start (两百二十二). `measured` writes a
 * lone 2 as 两, as before a measure word, 点 or 元 (两只, 两点, 两元); 二
 * everywhere else (二十二, 十二, 二月).
 */
function chinese(n: number, measured = false): string {
  if (n === 2) {
    return measured ? "两" : "二";
  }

  if (n >= 10 && n < 20) {
    return `十${n === 10 ? "" : DIGITS[n - 10]}`;
  }

  const digits = Array.from(String(n).padStart(4, "0"), Number);
  const first = digits.findIndex((d) => d !== 0);
  let text = "";
  let gap = false;

  for (let i = first; i < digits.length; i++) {
    const d = digits[i];

    if (d === 0) {
      gap = true;
      continue;
    }

    const place = PLACES[i];
    const digit = d === 2 && i === first && place !== "十" ? "两" : DIGITS[d];

    text += (gap ? "零" : "") + digit + place;
    gap = false;
  }

  return text;
}

/** The part of day a 24-hour hour falls in, said before a 12-hour time. */
function partOfDay(hour: number): string {
  if (hour < 6) {
    return "凌晨";
  }

  if (hour < 12) {
    return "上午";
  }

  if (hour < 13) {
    return "中午";
  }

  return hour < 18 ? "下午" : "晚上";
}

/** Minutes and 分, 1–9 with 零 (零五分); none on the hour. */
const minutes = (minute: number) =>
  minute === 0 ? "" : `${minute < 10 ? "零" : ""}${chinese(minute)}分`;

/**
 * A unit held together on one line (下午, 十一点, 五十九分), U+2060 WORD
 * JOINER between its characters: Chinese breaks a line between any two
 * characters, and a line ending inside a number misreads it (晚上十一点五十 /
 * 九分). The voice skips the joiner.
 */
const unit = (text: string) => Array.from(text).join("\u2060");

function spell(prompt: SpellablePrompt): string {
  switch (prompt.kind) {
    case "time": {
      const { hour, minute } = prompt;
      // Hour 0 is 零点; 12 stays 十二点 (中午十二点).
      const hourOnClock = hour > 12 ? hour - 12 : hour;
      const said =
        unit(partOfDay(hour)) +
        unit(`${hourOnClock === 0 ? "零" : chinese(hourOnClock, true)}点`);

      return minute === 0 ? said : said + unit(minutes(minute));
    }

    case "date":
      return (
        unit(`${chinese(prompt.month)}月`) + unit(`${chinese(prompt.day)}日`)
      );
    case "sum":
      // Spaced, so the screen's − never reads as 一: 二十 − 十一, not 二十−十一.
      return `${unit(chinese(prompt.a))} ${prompt.opWord} ${unit(chinese(prompt.b))}`;
    case "price":
      // The pack's currency is yuan, written 元 (the spoken 块 is out of scope).
      return unit(`${chinese(prompt.amount, true)}元`);
    case "count":
      return (
        unit(`${chinese(prompt.count, true)}${prompt.counter}`) +
        unit(prompt.word)
      );
  }
}

/**
 * A Chinese number prompt written out. A time is said on the 12-hour clock
 * with its part of day, but its hour counts from 零点, so its boxes show it
 * as the 24-hour clock does: 凌晨零点 is 00, 中午十二点 is 12 (a 12-hour
 * clock would show 12 for both).
 */
export const spellNumber: SpellNumber = (prompt) => ({
  text: spell(prompt),
  twelveHour: false,
});
