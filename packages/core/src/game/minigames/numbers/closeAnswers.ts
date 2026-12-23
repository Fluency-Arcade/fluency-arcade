/**
 * Numbers' close wrong answers to pick from at EASY (#963, #1248): the variants of a prompt's
 * right answer that a player who half heard it would take, of the same kind
 * and valid at the stage. Which of them a round shows, and that none is an
 * answer it accepts, is `numberChoices`'s. Relative imports keep it loadable
 * by `node --test`.
 */
import { numberAnswer } from "./numberAnswer.ts";
import type { NumberPrompt, PRICE_AMOUNTS } from "./numberPrompts.ts";

/** What a stage asks, which a close answer stays within. */
export interface CloseRange {
  /** Minutes between the times asked: 15 on the easy rules, 1 on the harder. */
  minuteStep: number;
  /** The biggest result a sum makes. */
  sumMax: number;
  /** The most a count asks. */
  countMax: number;
  /** The year a date falls in. */
  year: number;
  /** The amounts a price is asked in, by currency. */
  prices: typeof PRICE_AMOUNTS;
}

const MINUTES_IN_DAY = 24 * 60;

/** `digits` with the two at `i` and `j` swapped, unless they are alike or it would start with a 0. */
function swapped(digits: string, i: number, j: number): string[] {
  const out = Array.from(digits);

  [out[i], out[j]] = [out[j], out[i]];

  return out[0] === "0" || out[i] === out[j] ? [] : [out.join("")];
}

/** Every way to swap two of `digits`, none starting with a 0. */
function swaps(digits: string): string[] {
  const places = Array.from(digits, (_, i) => i);

  return places.flatMap((i) =>
    places.filter((j) => j > i).flatMap((j) => swapped(digits, i, j)),
  );
}

/** Every way to change one of `digits` at `at`, never to a leading 0. */
const changes = (digits: string, at: readonly number[]): string[] =>
  at.flatMap((i) =>
    Array.from("0123456789")
      .filter((d) => d !== digits[i] && !(i === 0 && d === "0"))
      .map((d) => digits.slice(0, i) + d + digits.slice(i + 1)),
  );

/**
 * A price's close answers in its currency's steps (1,200 won is 12 hundreds):
 * one digit changed or two swapped, so the same number of digits; a price
 * with one non-zero digit (5,000) changes only that one.
 */
function closePrices(
  amount: number,
  { min, max, step }: CloseRange["prices"][keyof CloseRange["prices"]],
): number[] {
  const digits = String(amount / step);
  const places = Array.from(digits, (_, i) => i);
  const nonZero = places.filter((i) => digits[i] !== "0");
  const at = nonZero.length === 1 ? nonZero : places;

  return [...changes(digits, at), ...swaps(digits)]
    .map((d) => Number(d) * step)
    .filter((p) => p >= min && p <= max);
}

/** A time `offsets` minutes away, wrapping within the day. */
const timesFrom = (
  { hour, minute }: Extract<NumberPrompt, { kind: "time" }>,
  offsets: readonly number[],
): NumberPrompt[] =>
  offsets.map((o) => {
    const at =
      (((hour * 60 + minute + o) % MINUTES_IN_DAY) + MINUTES_IN_DAY) %
      MINUTES_IN_DAY;

    return { kind: "time", hour: Math.floor(at / 60), minute: at % 60 };
  });

/** A date's day one or two off and its month one off (wrapping in the year), only real days of `year`. */
function closeDates(
  { month, day }: Extract<NumberPrompt, { kind: "date" }>,
  year: number,
): NumberPrompt[] {
  const days = [-2, -1, 1, 2].map(
    (o) => new Date(Date.UTC(year, month - 1, day + o)),
  );
  const months = [-1, 1].flatMap((o) => {
    const m = (month - 1 + o + 12) % 12;
    const date = new Date(Date.UTC(year, m, day));

    return date.getUTCMonth() === m ? [date] : [];
  });

  return [...days, ...months]
    .filter((date) => date.getUTCFullYear() === year)
    .map((date) => ({
      kind: "date",
      month: date.getUTCMonth() + 1,
      day: date.getUTCDate(),
    }));
}

/**
 * The close wrong answers to a prompt, in digits as its boxes show them (a
 * time on the clock it is said on, `twelveHour`), before any check against
 * the round:
 * - a time an hour off either way, or one or two minute steps;
 * - a date a day or two off, or a month;
 * - a sum's result 1 or 10 off, its digits swapped, or the other operation's;
 * - a price with one digit changed or two swapped (`closePrices`);
 * - a count 1 or 2 off.
 * Each stays within what the stage asks (`range`); a small one may give
 * fewer than a round needs.
 */
export function closeAnswers(
  prompt: NumberPrompt,
  twelveHour: boolean,
  range: CloseRange,
): string[] {
  const digitsOf = (variant: NumberPrompt) =>
    numberAnswer(variant, twelveHour).digits;
  const within = (most: number, least: number) => (n: number) =>
    n >= least && n <= most;

  switch (prompt.kind) {
    case "time": {
      const step = range.minuteStep;

      return timesFrom(prompt, [-60, 60, -step, step, -2 * step, 2 * step]).map(
        digitsOf,
      );
    }

    case "date":
      return closeDates(prompt, range.year).map(digitsOf);

    case "sum": {
      const { a, op, b } = prompt;
      const result = op === "plus" ? a + b : a - b;
      const other = op === "plus" ? a - b : a + b;

      return [
        ...[result - 1, result + 1, result - 10, result + 10, other]
          .filter(within(range.sumMax, 0))
          .map(String),
        ...swaps(String(result)).filter((s) => Number(s) <= range.sumMax),
      ];
    }

    case "price":
      return closePrices(prompt.amount, range.prices[prompt.currency]).map(
        String,
      );
    case "count":
      return [-2, -1, 1, 2]
        .map((o) => prompt.count + o)
        .filter(within(range.countMax, 1))
        .map(String);
  }
}
