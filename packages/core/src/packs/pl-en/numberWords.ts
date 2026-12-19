/**
 * The Polish pack's number spelling (#989, ADR 0034): a number prompt
 * written out as Polish says it, piętnasta czterdzieści pięć, czternasty
 * grudnia, siedem plus pięć, dwadzieścia dwa złote. Hand-written because no
 * platform spells numbers out (`Intl` has no spell-out) and core must stay
 * Hermes-safe: plain string code from the prompt's fields.
 */
import type {
  SpellablePrompt,
  SpellNumber,
} from "../../game/minigames/numbers/spelling.ts";

/** Zero to 19, each its own word. */
const UP_TO_19 = [
  "zero",
  "jeden",
  "dwa",
  "trzy",
  "cztery",
  "pięć",
  "sześć",
  "siedem",
  "osiem",
  "dziewięć",
  "dziesięć",
  "jedenaście",
  "dwanaście",
  "trzynaście",
  "czternaście",
  "piętnaście",
  "szesnaście",
  "siedemnaście",
  "osiemnaście",
  "dziewiętnaście",
];

const TENS = [
  "",
  "",
  "dwadzieścia",
  "trzydzieści",
  "czterdzieści",
  "pięćdziesiąt",
  "sześćdziesiąt",
  "siedemdziesiąt",
  "osiemdziesiąt",
  "dziewięćdziesiąt",
];

const HUNDREDS = ["", "sto", "dwieście", "trzysta", "czterysta"];

/** First to 19th, masculine. */
const ORDINALS_UP_TO_19 = [
  "",
  "pierwszy",
  "drugi",
  "trzeci",
  "czwarty",
  "piąty",
  "szósty",
  "siódmy",
  "ósmy",
  "dziewiąty",
  "dziesiąty",
  "jedenasty",
  "dwunasty",
  "trzynasty",
  "czternasty",
  "piętnasty",
  "szesnasty",
  "siedemnasty",
  "osiemnasty",
  "dziewiętnasty",
];

const ORDINAL_TENS = ["", "", "dwudziesty", "trzydziesty"];

/** The months in the genitive, as a date says them: czternasty grudnia. */
const MONTHS = [
  "stycznia",
  "lutego",
  "marca",
  "kwietnia",
  "maja",
  "czerwca",
  "lipca",
  "sierpnia",
  "września",
  "października",
  "listopada",
  "grudnia",
];

/** Zero to 400: sto dwadzieścia dwa. */
function number(n: number): string {
  if (n < 20) {
    return UP_TO_19[n];
  }

  const words = [];
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;

  if (hundreds > 0) {
    words.push(HUNDREDS[hundreds]);
  }

  if (rest >= 20) {
    words.push(TENS[Math.floor(rest / 10)]);

    if (rest % 10 > 0) {
      words.push(UP_TO_19[rest % 10]);
    }
  } else if (rest > 0) {
    words.push(UP_TO_19[rest]);
  }

  return words.join(" ");
}

/** First to 31st, masculine, as a day is: dwudziesty drugi. */
function ordinal(n: number): string {
  if (n < 20) {
    return ORDINALS_UP_TO_19[n];
  }

  const tens = ORDINAL_TENS[Math.floor(n / 10)];

  return n % 10 === 0 ? tens : `${tens} ${ORDINALS_UP_TO_19[n % 10]}`;
}

/** An ordinal before a feminine noun, as an hour is (godzina): dwudziesta trzecia. */
const feminine = (n: number): string =>
  ordinal(n)
    .split(" ")
    .map((word) => word.replace(/ci$/, "cia").replace(/[yi]$/, "a"))
    .join(" ");

/** The noun's count form: jeden złoty, dwa złote, pięć złotych; 12 to 14 take złotych. */
function zloty(n: number): string {
  if (n === 1) {
    return "złoty";
  }

  const unit = n % 10;
  const teen = n % 100 >= 12 && n % 100 <= 14;

  return unit >= 2 && unit <= 4 && !teen ? "złote" : "złotych";
}

function spell(prompt: SpellablePrompt): string {
  switch (prompt.kind) {
    case "time": {
      const { hour, minute } = prompt;

      if (hour === 0 && minute === 0) {
        return "północ";
      }

      const said = hour === 0 ? "zero" : feminine(hour);

      if (minute === 0) {
        return said;
      }

      return minute < 10
        ? `${said} zero ${number(minute)}`
        : `${said} ${number(minute)}`;
    }

    case "date":
      return `${ordinal(prompt.day)} ${MONTHS[prompt.month - 1]}`;
    case "sum":
      return `${number(prompt.a)} ${prompt.opWord} ${number(prompt.b)}`;
    case "price":
      // The pack's currency is złoty.
      return `${number(prompt.amount)} ${zloty(prompt.amount)}`;
    case "count":
      throw new Error("The Polish pack has no counters to count with");
  }
}

/** A Polish number prompt written out; a time on the 24-hour clock, as Polish says it. */
export const spellNumber: SpellNumber = (prompt) => ({
  text: spell(prompt),
  twelveHour: false,
});
