/**
 * Numbers' number prompts: a time or a date, drawn at random, said in the
 * pack's language and answered in digits. Plain functions with no `Intl`
 * (Hermes lacks parts of it): the app says each prompt with its own
 * formatting and hands back the words (ADR 0029).
 */
import { RULES } from "../../../config/game.ts";
import type { LanguagePack } from "../../../packs/types.ts";
import {
  answerLang,
  langText,
  type NumberKind,
  type Reason,
  type Round,
  type RoundDraw,
} from "../../types.ts";

/** A number prompt: a time of day (hour 0–23) or a day of the year (month 1–12). Generated, never a pack item. */
export type NumberPrompt =
  | { kind: "time"; hour: number; minute: number }
  | { kind: "date"; month: number; day: number };

/**
 * How the app said a prompt: the words, and for a time whether its clock
 * counts 12 hours (오후 3:45) or 24 (15:45), so the boxes show the hour as said.
 */
interface SaidNumber {
  text: string;
  twelveHour: boolean;
}

export type SayNumber = (prompt: NumberPrompt) => SaidNumber;

/** What the answer boxes draw between the two pairs of digits: never typed. */
export const NUMBER_SEPARATOR: Record<NumberKind, string> = {
  time: ":",
  date: "/",
};

/** Every answer is four digits: HH:MM or DD/MM (day then month, the English base's order). */
export const NUMBER_DIGITS = 4;

/** Before this stage a time is a whole, half or quarter hour; from it, any minute. */
const ANY_MINUTE_STAGE = 3;

const pad = (n: number) => String(n).padStart(2, "0");

const pick = (n: number, random: () => number) => Math.floor(random() * n);

/** How many days the month has (1–12) in this year. */
const daysIn = (year: number, month: number) =>
  new Date(Date.UTC(year, month, 0)).getUTCDate();

/** A time or a date, half each; a time's minute is a quarter hour before stage 3. A date is a real day of `year`. */
export function drawNumberPrompt({
  stage,
  year,
  random = Math.random,
}: {
  stage: number;
  year: number;
  random?: () => number;
}): NumberPrompt {
  if (random() < 0.5) {
    const minute =
      stage < ANY_MINUTE_STAGE ? 15 * pick(4, random) : pick(60, random);

    return { kind: "time", hour: pick(24, random), minute };
  }

  const month = 1 + pick(12, random);

  return { kind: "date", month, day: 1 + pick(daysIn(year, month), random) };
}

/**
 * A prompt's answer in digits: `digits` as the boxes show it once the round
 * is over (a time's hour as said), and every answer that is right. A time
 * takes the hour on either clock: 오후 3:45 is 0345 or 1545, midnight 12 or 00.
 */
export function numberAnswer(
  prompt: NumberPrompt,
  twelveHour: boolean,
): { digits: string; accepted: string[] } {
  if (prompt.kind === "date") {
    const digits = pad(prompt.day) + pad(prompt.month);

    return { digits, accepted: [digits] };
  }

  const { hour, minute } = prompt;
  const h12 = pad(((hour + 11) % 12) + 1) + pad(minute);
  const h24 = pad(hour) + pad(minute);
  const [said, twin] = twelveHour ? [h12, h24] : [h24, h12];

  return { digits: said, accepted: said === twin ? [said] : [said, twin] };
}

/** Digits as the boxes show them, with the colon or slash drawn between: 03:45, 14/12. */
export const shownAnswer = (kind: NumberKind, digits: string): string =>
  `${digits.slice(0, 2)}${NUMBER_SEPARATOR[kind]}${digits.slice(2)}`;

/** A Numbers round's kind, which sets its boxes; any other round is a bug, so it throws. */
export function numberKindOf(round: Round): NumberKind {
  if (!round.number) {
    throw new Error(`Round ${round.promptId} is not a number prompt`);
  }

  return round.number;
}

/** The round for a prompt: said once before the fuse starts, answered in digits. */
function numberRound(
  pack: LanguagePack,
  prompt: NumberPrompt,
  say: SayNumber,
): Round {
  const { target } = pack.meta;
  const said = say(prompt);
  const { digits, accepted } = numberAnswer(prompt, said.twelveHour);
  const id = `numbers:${prompt.kind}:${digits}`;

  return {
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
    number: prompt.kind,
  };
}

/** The ready screen's round: always 3:45 in the afternoon. */
export const sampleNumberRound = (pack: LanguagePack, say: SayNumber): Round =>
  numberRound(pack, { kind: "time", hour: 15, minute: 45 }, say);

/**
 * A Numbers duel's draw: a fresh prompt each round, in random order. It
 * counts right answers as they settle to know the stage, since a solo stage
 * clears with the rival's last heart (`RULES.startHearts` right answers).
 */
export function startNumberDraw(
  pack: LanguagePack,
  say: SayNumber,
  { year, random = Math.random }: { year: number; random?: () => number },
): RoundDraw {
  let right = 0;

  return {
    next: () => {
      const stage = 1 + Math.floor(right / RULES.startHearts);

      return numberRound(pack, drawNumberPrompt({ stage, year, random }), say);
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
