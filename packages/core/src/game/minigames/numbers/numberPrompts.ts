/**
 * Numbers' number prompts: a time, a date, a sum, a price or a count, drawn at random,
 * said in the pack's language and answered in digits. A pack with a spelling
 * module writes each prompt out in words and says that (`./spelling.ts`, #878). Plain functions with no
 * `Intl` (Hermes lacks parts of it): the app says times, dates and prices with
 * its own formatting and hands back the words (ADR 0029); a sum is digits and
 * the pack's own words for plus and minus, a count digits and a counter
 * (`./counters.ts`).
 */
import { RULES } from "../../../config/game.ts";
import { shuffle } from "../../../lib/random.ts";
import type { LanguagePack, PackMeta } from "../../../packs/types.ts";
import {
  answerLang,
  type Difficulty,
  langText,
  type NumberKind,
  type Reason,
  type Round,
  type RoundDraw,
} from "../../types.ts";
import { type CountPrompt, drawCount, sayCount } from "./counters.ts";
import { spellPrompt } from "./spelling.ts";

type Currency = NonNullable<PackMeta["currency"]>;

/**
 * A number prompt: a time of day (hour 0–23), a day of the year (month 1–12),
 * a sum of two whole numbers, a whole price in the pack's currency, or a
 * count of a pack word. Generated, never a pack item itself.
 */
export type NumberPrompt =
  | { kind: "time"; hour: number; minute: number }
  | { kind: "date"; month: number; day: number }
  | { kind: "sum"; a: number; op: "plus" | "minus"; b: number }
  | { kind: "price"; amount: number; currency: Currency }
  | CountPrompt;

/** The prompts the app says; a sum and a count core says itself. */
export type SaidPrompt = Exclude<NumberPrompt, { kind: "sum" | "count" }>;

/**
 * How the app said a prompt: the words, and for a time whether its clock
 * counts 12 hours (오후 3:45) or 24 (15:45), so the boxes show an am hour as
 * said and a pm one on the 24-hour clock.
 */
export interface SaidNumber {
  text: string;
  twelveHour: boolean;
}

export type SayNumber = (prompt: SaidPrompt) => SaidNumber;

/** The kinds answered in four boxes, two pairs of digits. */
type BoxedKind = Extract<NumberKind, "time" | "date">;

/** What the answer boxes draw between the two pairs of digits: never typed. */
export const NUMBER_SEPARATOR: Record<BoxedKind, string> = {
  time: ":",
  date: "/",
};

/** A time or a date is four digits: HH:MM or DD/MM (day then month, the English base's order). */
export const NUMBER_DIGITS = 4;

/** The most digits the open box takes: more than any sum, price or count, so it never hints at the length. */
export const OPEN_BOX_DIGITS = 7;

/**
 * The digits a player typed into the answer boxes, at most `most` of them.
 * Full-width digits (１５４５, from a Japanese keyboard in hiragana mode)
 * count as their ASCII ones; commas, spaces and anything else are dropped,
 * as the colon or slash is drawn, never typed.
 */
export const typedDigits = (value: string, most: number): string =>
  value
    .replace(/[０-９]/g, (digit) =>
      String.fromCharCode(digit.charCodeAt(0) - 0xfee0),
    )
    .replace(/\D/g, "")
    .slice(0, most);

/**
 * A sum, a price or a count is typed into one open box, the same size
 * whatever the answer, so it never shows how many digits; a time or a date
 * into four boxes.
 */
export const isOpenBox = (
  kind: NumberKind,
): kind is "sum" | "price" | "count" =>
  kind === "sum" || kind === "price" || kind === "count";

/**
 * On the easy rules a time is a whole, half or quarter hour, a sum makes at
 * most 20 and a count is at most 10; on the harder rules, any minute, sums
 * up to 100 and counts up to 30. NORMAL plays the harder rules from this
 * stage (#867).
 */
const HARDER_STAGE = 3;

/** Whether a round at this stage and difficulty is drawn on the harder rules: never on EASY, from stage 1 on HARD. */
const harderRules = (stage: number, difficulty: Difficulty): boolean =>
  difficulty === "hard" || (difficulty === "normal" && stage >= HARDER_STAGE);

/** The biggest result a sum makes on the easy and the harder rules. */
const SUM_MAX = { early: 20, later: 100 };

/**
 * The whole amounts a PRICE round asks in each currency, sized to what things
 * cost there: won in hundreds, yen in tens, the rest in whole units.
 */
export const PRICE_AMOUNTS: Record<
  Currency,
  { min: number; max: number; step: number }
> = {
  KRW: { min: 1000, max: 50_000, step: 100 },
  JPY: { min: 100, max: 10_000, step: 10 },
  CNY: { min: 1, max: 500, step: 1 },
  EUR: { min: 1, max: 100, step: 1 },
  PLN: { min: 1, max: 400, step: 1 },
};

const pad = (n: number) => String(n).padStart(2, "0");

const pick = (n: number, random: () => number) => Math.floor(random() * n);

/** How many days the month has (1–12) in this year. */
const daysIn = (year: number, month: number) =>
  new Date(Date.UTC(year, month, 0)).getUTCDate();

/** A sum of two numbers from 1, its result at most `max` and never below 0. */
function drawSum(max: number, random: () => number): NumberPrompt {
  if (random() < 0.5) {
    const a = 1 + pick(max - 1, random);

    return { kind: "sum", a, op: "plus", b: 1 + pick(max - a, random) };
  }

  const a = 1 + pick(max, random);

  return { kind: "sum", a, op: "minus", b: 1 + pick(a, random) };
}

/** A whole price in the currency, one of its steps between its least and most. */
function drawPrice(currency: Currency, random: () => number): NumberPrompt {
  const { min, max, step } = PRICE_AMOUNTS[currency];
  const amount = min + step * pick((max - min) / step + 1, random);

  return { kind: "price", amount, currency };
}

/** The number prompts a draw deals in: how far in, at which difficulty, the year its dates fall in, and its random numbers. */
interface DrawSettings {
  stage: number;
  difficulty: Difficulty;
  year: number;
  random: () => number;
}

/**
 * Any kind the pack can say, in equal shares: a time and a date always, a sum
 * when it has the words for plus and minus, a price when it has a currency,
 * a count when it has counters.
 * A time's minute is a quarter hour and a sum makes at most 20 on the easy
 * rules (`harderRules`); prices and dates are the same at every difficulty.
 * A date is a real day of `year`.
 */
export function drawNumberPrompt({
  stage,
  difficulty = "normal",
  year,
  meta = {},
  random = Math.random,
}: {
  stage: number;
  difficulty?: Difficulty;
  year: number;
  meta?: Pick<PackMeta, "numbers" | "currency" | "counters">;
  random?: () => number;
}): NumberPrompt {
  const kinds: NumberKind[] = ["time", "date"];

  if (meta.numbers) {
    kinds.push("sum");
  }

  if (meta.currency) {
    kinds.push("price");
  }

  if (meta.counters) {
    kinds.push("count");
  }

  return drawOfKind(kinds[pick(kinds.length, random)], meta, {
    stage,
    difficulty,
    year,
    random,
  });
}

/** A prompt of this kind, which the pack can say. */
function drawOfKind(
  kind: NumberKind,
  { currency, counters }: Pick<PackMeta, "currency" | "counters">,
  { stage, difficulty, year, random }: DrawSettings,
): NumberPrompt {
  const harder = harderRules(stage, difficulty);

  if (kind === "sum") {
    return drawSum(harder ? SUM_MAX.later : SUM_MAX.early, random);
  }

  if (kind === "price" && currency) {
    return drawPrice(currency, random);
  }

  if (kind === "count" && counters) {
    return drawCount(counters, harder, random);
  }

  if (kind === "time") {
    const minute = harder ? pick(60, random) : 15 * pick(4, random);

    return { kind: "time", hour: pick(24, random), minute };
  }

  const month = 1 + pick(12, random);

  return { kind: "date", month, day: 1 + pick(daysIn(year, month), random) };
}

/** Prompts drawn for a round's wrong answers before giving up: far more than the smallest kind (a count from 1 to 10) needs. */
const CHOICE_TRIES = 200;

/**
 * A round's four answers for PICK (#839), shuffled: the one said and three
 * other prompts' of its kind at its stage, as its boxes would show them, none
 * an answer the round takes (a time's other clock).
 */
function numberChoices(
  pack: LanguagePack,
  prompt: NumberPrompt,
  round: Pick<Round, "reveal" | "accepted">,
  twelveHour: boolean,
  settings: DrawSettings,
): string[] {
  const shown = new Set([round.reveal.text]);

  for (let i = 0; i < CHOICE_TRIES && shown.size < RULES.choiceOptions; i++) {
    const other = drawOfKind(prompt.kind, pack.meta, settings);
    const { digits } = numberAnswer(other, twelveHour);

    if (!round.accepted.includes(digits)) {
      shown.add(shownAnswer(prompt.kind, digits));
    }
  }

  return shuffle([...shown], settings.random);
}

/** The one right answer to a sum, a price or a count. */
function oneAnswer(
  prompt: Exclude<NumberPrompt, { kind: "time" | "date" }>,
): string {
  switch (prompt.kind) {
    case "sum":
      return String(
        prompt.op === "plus" ? prompt.a + prompt.b : prompt.a - prompt.b,
      );
    case "price":
      return String(prompt.amount);
    case "count":
      return String(prompt.count);
  }
}

/** The answer shown first, then any other right answer, once each. */
const answers = (digits: string, other: string) => ({
  digits,
  accepted: digits === other ? [digits] : [digits, other],
});

/**
 * A prompt's answer in digits: `digits` as the boxes show it once the round
 * is over, and every answer that is right. A time takes the hour on either
 * clock: 오후 3:45 is 1545 or 0345, midnight 12 or 00. It shows on the clock
 * it is said on, except that an afternoon hour said on the 12-hour clock
 * shows on the 24-hour one, so it reads as pm: 15:45, not 03:45. A date
 * shows day then month and is right in either order, since the prompt says
 * which is which: 4 December is 0412 or 1204. A sum is its result, a price
 * its amount and a count how many, with no leading zeros.
 */
export function numberAnswer(
  prompt: NumberPrompt,
  twelveHour: boolean,
): { digits: string; accepted: string[] } {
  if (prompt.kind === "date") {
    return answers(
      pad(prompt.day) + pad(prompt.month),
      pad(prompt.month) + pad(prompt.day),
    );
  }

  if (prompt.kind !== "time") {
    const digits = oneAnswer(prompt);

    return { digits, accepted: [digits] };
  }

  const { hour, minute } = prompt;
  const h12 = pad(((hour + 11) % 12) + 1) + pad(minute);
  const h24 = pad(hour) + pad(minute);

  return twelveHour && hour < 12 ? answers(h12, h24) : answers(h24, h12);
}

/** Digits as the boxes show them, with the colon or slash drawn between: 03:45, 14/12; a sum, a price or a count bare: 12, 3000. */
export const shownAnswer = (kind: NumberKind, digits: string): string =>
  isOpenBox(kind)
    ? digits
    : `${digits.slice(0, 2)}${NUMBER_SEPARATOR[kind]}${digits.slice(2)}`;

/** A Numbers round's kind, which sets its boxes; any other round is a bug, so it throws. */
export function numberKindOf(round: Round): NumberKind {
  if (!round.number) {
    throw new Error(`Round ${round.promptId} is not a number prompt`);
  }

  return round.number;
}

/**
 * How a sum is said: its digits and the pack's words, "7 더하기 5". Only
 * drawn for a pack with the words, so their absence is a bug.
 */
function saySum(
  pack: LanguagePack,
  { a, op, b }: Extract<NumberPrompt, { kind: "sum" }>,
): SaidNumber {
  const words = pack.meta.numbers;

  if (!words) {
    throw new Error(`Pack ${pack.meta.id} has no words for a sum`);
  }

  return { text: `${String(a)} ${words[op]} ${String(b)}`, twelveHour: false };
}

/** How a duel deals: at which difficulty, and whether its answers are picked from four (PICK, #839) or typed. */
interface DealSettings {
  difficulty: Difficulty;
  pick: boolean;
}

/**
 * The round for a prompt: said once before the fuse starts (written out
 * too, for a pack with a spelling module, #878), answered in digits, or with `choices` (PICK) picked from four of its kind drawn by
 * these settings. It plays at its ANSWER BY's time at the difficulty's (#867).
 */
function numberRound(
  pack: LanguagePack,
  prompt: NumberPrompt,
  say: SayNumber,
  { difficulty, pick: picked }: DealSettings,
  choices?: DrawSettings,
): Round {
  const { target } = pack.meta;
  const spelled = spellPrompt(pack, prompt);
  const said =
    spelled ??
    (prompt.kind === "sum"
      ? saySum(pack, prompt)
      : prompt.kind === "count"
        ? { text: sayCount(pack, prompt), twelveHour: false }
        : say(prompt));
  const { digits, accepted } = numberAnswer(prompt, said.twelveHour);
  const id = `numbers:${prompt.kind}:${digits}`;

  const round: Round = {
    itemId: id,
    promptId: id,
    tier: 1,
    // Never recorded: Numbers keeps no word history. Listening's kind, as both hear the target and answer.
    promptKind: "toBase",
    prompt: langText(target, said.text),
    accepted,
    reveal: langText(target, shownAnswer(prompt.kind, digits)),
    answerLang: answerLang(target),
    spoken: true,
    ...(spelled && { written: true }),
    number: prompt.kind,
    fuse: { of: picked ? "numbers-pick" : "numbers-type", difficulty },
  };

  return choices
    ? {
        ...round,
        options: numberChoices(pack, prompt, round, said.twelveHour, choices),
      }
    : round;
}

/** The ready screen's round: always 3:45 in the afternoon, at the time the first round will have. */
export const sampleNumberRound = (
  pack: LanguagePack,
  say: SayNumber,
  deal: DealSettings = { difficulty: "normal", pick: false },
): Round =>
  numberRound(pack, { kind: "time", hour: 15, minute: 45 }, say, deal);

/**
 * A Numbers duel's draw: a fresh prompt each round, in random order, at the
 * difficulty's rules and time (#867), typed or with `pick` (PICK, #839)
 * picked from four. It counts right answers as they settle to know the
 * stage, since a solo stage clears with the rival's last heart
 * (`RULES.startHearts` right answers).
 */
export function startNumberDraw(
  pack: LanguagePack,
  say: SayNumber,
  {
    year,
    difficulty = "normal",
    random = Math.random,
    pick: picked = false,
  }: {
    year: number;
    difficulty?: Difficulty;
    random?: () => number;
    pick?: boolean;
  },
): RoundDraw {
  let right = 0;

  return {
    next: () => {
      const settings = {
        stage: 1 + Math.floor(right / RULES.startHearts),
        difficulty,
        year,
        random,
      };

      return numberRound(
        pack,
        drawNumberPrompt({ ...settings, meta: pack.meta }),
        say,
        { difficulty, pick: picked },
        picked ? settings : undefined,
      );
    },
    // Number prompts are generated: there are no due items to work in.
    workIn: () => undefined,
    settle: (_round: Round, reason: Reason) => {
      if (reason === "correct") {
        right += 1;
      }
    },
  };
}
