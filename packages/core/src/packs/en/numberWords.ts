/**
 * The English course's number spelling (#402, ADR 0034): a number prompt
 * written out as English says it, three forty-five in the afternoon, the
 * fourteenth of December, seven plus five. Hand-written because no platform
 * spells numbers out (`Intl` has no spell-out) and core must stay
 * Hermes-safe: plain string code from the prompt's fields.
 */
import type {
  SpellablePrompt,
  SpellNumber,
} from "../../game/minigames/numbers/spelling.ts";

/** Zero to 19, each one word. */
const UNDER_20 = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
  "thirteen",
  "fourteen",
  "fifteen",
  "sixteen",
  "seventeen",
  "eighteen",
  "nineteen",
];

/** The tens from 20, joined to a unit with a hyphen: forty-five. */
const TENS = [
  "",
  "",
  "twenty",
  "thirty",
  "forty",
  "fifty",
  "sixty",
  "seventy",
  "eighty",
  "ninety",
];

/** Zero to 100, as sums, minutes and days say it: seven, forty-five, one hundred. */
function cardinal(n: number): string {
  if (n === 100) {
    return "one hundred";
  }

  if (n < 20) {
    return UNDER_20[n];
  }

  const unit = n % 10;
  const tens = TENS[Math.floor(n / 10)];

  return unit === 0 ? tens : `${tens}-${UNDER_20[unit]}`;
}

/** The ordinals that aren't the number plus -th. */
const IRREGULAR_ORDINALS: Partial<Record<string, string>> = {
  one: "first",
  two: "second",
  three: "third",
  five: "fifth",
  eight: "eighth",
  nine: "ninth",
  twelve: "twelfth",
};

/** 1 to 31 as an ordinal, its last word changed: first, twelfth, twentieth, twenty-second. */
function ordinal(n: number): string {
  const said = cardinal(n);
  const last = /[a-z]+$/.exec(said)?.[0] ?? said;
  const stem = said.slice(0, said.length - last.length);
  const irregular = IRREGULAR_ORDINALS[last];

  if (irregular) {
    return stem + irregular;
  }

  return stem + (last.endsWith("y") ? `${last.slice(0, -1)}ieth` : `${last}th`);
}

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** The part of day a 24-hour hour falls in: the morning from 1:00, the afternoon from noon, the evening from 18:00, the night from 21:00 to 0:59. */
function partOfDay(hour: number): string {
  if (hour === 0 || hour >= 21) {
    return "at night";
  }

  if (hour < 12) {
    return "in the morning";
  }

  return hour < 18 ? "in the afternoon" : "in the evening";
}

/** The minutes after the hour: o'clock, oh five, forty-five. */
function minutes(minute: number): string {
  if (minute === 0) {
    return "o'clock";
  }

  return minute < 10 ? `oh ${cardinal(minute)}` : cardinal(minute);
}

function spell(prompt: SpellablePrompt): string {
  switch (prompt.kind) {
    case "time": {
      if (prompt.minute === 0 && prompt.hour % 12 === 0) {
        return prompt.hour === 0 ? "midnight" : "noon";
      }

      const hour = ((prompt.hour + 11) % 12) + 1;

      return `${cardinal(hour)} ${minutes(prompt.minute)} ${partOfDay(prompt.hour)}`;
    }

    case "date":
      return `the ${ordinal(prompt.day)} of ${MONTHS[prompt.month - 1]}`;
    case "sum":
      return `${cardinal(prompt.a)} ${prompt.opWord} ${cardinal(prompt.b)}`;
    case "price":
      throw new Error("The English course has no currency to price in");
    case "count":
      throw new Error("The English course has no counters to count with");
  }
}

/** An English number prompt written out; a time on the 12-hour clock, as English says it. */
export const spellNumber: SpellNumber = (prompt) => ({
  text: spell(prompt),
  twelveHour: prompt.kind === "time",
});
