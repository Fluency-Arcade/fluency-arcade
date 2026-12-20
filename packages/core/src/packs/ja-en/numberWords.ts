/**
 * The Japanese pack's number spelling (#990, ADR 0034): a number prompt
 * written out in kanji numerals, 午後三時四十五分, 十二月十四日, 七 たす 五,
 * 三千五百円, 猫三匹. Hand-written because no platform spells numbers out
 * (`Intl` has no spell-out) and core must stay Hermes-safe: plain string
 * code from the prompt's fields.
 */
import type {
  SpellablePrompt,
  SpellNumber,
} from "../../game/minigames/numbers/spelling.ts";

/** Kanji digits 1–9. */
const DIGITS = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九"];

/** A four-digit group's places, thousands first. */
const PLACES = ["千", "百", "十", ""];

/** One to 9,999 in kanji, with no 一 before 十, 百 or 千: 千十, 三千五百. */
function group(n: number): string {
  const digits = String(n).padStart(4, "0");

  return PLACES.map((place, i) => {
    const d = Number(digits[i]);

    if (d === 0) {
      return "";
    }

    return (d === 1 && place ? "" : DIGITS[d]) + place;
  }).join("");
}

/** A whole number from 1 in kanji, with 一 before 万: 一万, 一万二千. */
function kanji(n: number): string {
  const man = Math.floor(n / 10_000);
  const rest = n % 10_000;

  return (man === 0 ? "" : `${group(man)}万`) + (rest === 0 ? "" : group(rest));
}

/**
 * A unit held together on one line (午後, 十一時, 五十九分), U+2060 WORD
 * JOINER between its characters: Japanese breaks a line between any two
 * kanji, and a line ending inside a number misreads it (午後十一時五十 / 九分).
 * The voice skips the joiner.
 */
const unit = (text: string) => Array.from(text).join("\u2060");

function spell(prompt: SpellablePrompt): string {
  switch (prompt.kind) {
    case "time": {
      const { hour, minute } = prompt;
      const halfDay = hour < 12 ? "午前" : "午後";
      // Hours 0 and 12 are 零時, as timetables write them.
      const hourOnClock = hour % 12;
      const said =
        unit(halfDay) +
        unit(`${hourOnClock === 0 ? "零" : kanji(hourOnClock)}時`);

      return minute === 0 ? said : said + unit(`${kanji(minute)}分`);
    }

    case "date":
      return unit(`${kanji(prompt.month)}月`) + unit(`${kanji(prompt.day)}日`);
    case "sum":
      // Spaced, so the screen's − never reads as part of a number: 二十 − 十一, not 二十−十一.
      return `${unit(kanji(prompt.a))} ${prompt.opWord} ${unit(kanji(prompt.b))}`;
    case "price":
      // The pack's currency is yen.
      return unit(`${kanji(prompt.amount)}円`);
    case "count":
      return (
        unit(prompt.word) + unit(`${kanji(prompt.count)}${prompt.counter}`)
      );
  }
}

/**
 * A Japanese number prompt written out. A time is said with 午前 or 午後 but
 * its hour counts from 零時, so its boxes show it as the 24-hour clock does:
 * 午前零時 is 00, 午後零時 is 12 (a 12-hour clock would show 12 for both).
 */
export const spellNumber: SpellNumber = (prompt) => ({
  text: spell(prompt),
  twelveHour: false,
});
