/**
 * The German pack's number spelling (#1208, ADR 0034): a number prompt
 * written out as German says it, fünfzehn Uhr fünfundvierzig, der vierzehnte
 * Dezember, sieben plus fünf, einundzwanzig Euro. Compounds are one word.
 * Hand-written because no platform spells numbers out (`Intl` has no
 * spell-out) and core must stay Hermes-safe: plain string code from the
 * prompt's fields.
 */
import type {
  SpellablePrompt,
  SpellNumber,
} from "../../game/minigames/numbers/spelling.ts";

/** Zero to 19, each its own word; 1 counted alone is eins. */
const UP_TO_19 = [
  "null",
  "eins",
  "zwei",
  "drei",
  "vier",
  "fünf",
  "sechs",
  "sieben",
  "acht",
  "neun",
  "zehn",
  "elf",
  "zwölf",
  "dreizehn",
  "vierzehn",
  "fünfzehn",
  "sechzehn",
  "siebzehn",
  "achtzehn",
  "neunzehn",
];

/** The tens from 20 to 90. */
const TENS = [
  "",
  "",
  "zwanzig",
  "dreißig",
  "vierzig",
  "fünfzig",
  "sechzig",
  "siebzig",
  "achtzig",
  "neunzig",
];

/** Zero to 100 counted alone: eins, einundzwanzig, siebenunddreißig, hundert. */
function number(n: number): string {
  if (n === 100) {
    return "hundert";
  }

  if (n < 20) {
    return UP_TO_19[n];
  }

  const unit = n % 10;
  const tens = TENS[Math.floor(n / 10)];

  // Inside a compound 1 is ein: einundzwanzig.
  return unit === 0 ? tens : `${unit === 1 ? "ein" : UP_TO_19[unit]}und${tens}`;
}

/** A number before a noun, as before Uhr and Euro: ein Uhr, ein Euro. */
function beforeNoun(n: number): string {
  return n === 1 ? "ein" : number(n);
}

/** The ordinal after der: erste, dritte, siebte, achte; te up to 19, ste from 20. */
function ordinal(n: number): string {
  if (n === 1) {
    return "erste";
  }

  if (n === 3) {
    return "dritte";
  }

  if (n === 7) {
    return "siebte";
  }

  // Acht already ends in t: achte, achtzehnte.
  if (n === 8) {
    return "achte";
  }

  return n < 20 ? `${number(n)}te` : `${number(n)}ste`;
}

const MONTHS = [
  "Januar",
  "Februar",
  "März",
  "April",
  "Mai",
  "Juni",
  "Juli",
  "August",
  "September",
  "Oktober",
  "November",
  "Dezember",
];

function spell(prompt: SpellablePrompt): string {
  switch (prompt.kind) {
    case "time": {
      // Minutes as numbers, never Viertel or halb (it would change the hour said).
      const hour = `${beforeNoun(prompt.hour)} Uhr`;

      return prompt.minute === 0 ? hour : `${hour} ${number(prompt.minute)}`;
    }

    case "date":
      return `der ${ordinal(prompt.day)} ${MONTHS[prompt.month - 1]}`;
    case "sum":
      return `${number(prompt.a)} ${prompt.opWord} ${number(prompt.b)}`;
    case "price":
      // The pack's currency is euros, Euro whatever the amount.
      return `${beforeNoun(prompt.amount)} Euro`;
    case "count":
      throw new Error("The German pack has no counters to count with");
  }
}

/** A German number prompt written out; a time on the 24-hour clock, as German says it. */
export const spellNumber: SpellNumber = (prompt) => ({
  text: spell(prompt),
  twelveHour: false,
});
