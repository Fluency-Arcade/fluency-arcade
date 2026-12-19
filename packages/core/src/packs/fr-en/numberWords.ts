/**
 * The French pack's number spelling (#988, ADR 0034): a number prompt
 * written out as French says it, quinze heures quarante-cinq, le quatorze
 * décembre, sept plus cinq, quatre-vingt-dix-neuf euros. Traditional
 * (pre-1990) hyphens. Hand-written because no platform spells numbers out
 * (`Intl` has no spell-out) and core must stay Hermes-safe: plain string
 * code from the prompt's fields.
 */
import type {
  SpellablePrompt,
  SpellNumber,
} from "../../game/minigames/numbers/spelling.ts";

/** Zero to 19, each its own word. */
const UP_TO_19 = [
  "zéro",
  "un",
  "deux",
  "trois",
  "quatre",
  "cinq",
  "six",
  "sept",
  "huit",
  "neuf",
  "dix",
  "onze",
  "douze",
  "treize",
  "quatorze",
  "quinze",
  "seize",
  "dix-sept",
  "dix-huit",
  "dix-neuf",
];

/** The tens from 20 to 60; 70 and 90 are said as 60 and 80 plus the teens. */
const TENS = ["", "", "vingt", "trente", "quarante", "cinquante", "soixante"];

/** Zero to 100, masculine: vingt et un, soixante et onze, quatre-vingts, quatre-vingt-un. */
function number(n: number): string {
  if (n === 100) {
    return "cent";
  }

  if (n < 20) {
    return UP_TO_19[n];
  }

  if (n < 60) {
    const unit = n % 10;
    const tens = TENS[Math.floor(n / 10)];

    if (unit === 0) {
      return tens;
    }

    return unit === 1 ? `${tens} et un` : `${tens}-${UP_TO_19[unit]}`;
  }

  if (n < 80) {
    const rest = n - 60;

    if (rest === 0) {
      return "soixante";
    }

    // Only 61 and 71 take et; quatre-vingt-un and quatre-vingt-onze don't.
    return rest === 1 || rest === 11
      ? `soixante et ${UP_TO_19[rest]}`
      : `soixante-${UP_TO_19[rest]}`;
  }

  // Quatre-vingts takes its s only with nothing after it.
  return n === 80 ? "quatre-vingts" : `quatre-vingt-${UP_TO_19[n - 80]}`;
}

/** A number before a feminine noun, as hours and minutes are: une heure, vingt et une. */
function feminine(n: number): string {
  return number(n).replace(/un$/, "une");
}

const MONTHS = [
  "janvier",
  "février",
  "mars",
  "avril",
  "mai",
  "juin",
  "juillet",
  "août",
  "septembre",
  "octobre",
  "novembre",
  "décembre",
];

/** The hour said: minuit, midi, une heure, quinze heures. */
function hour(h: number): string {
  if (h === 0) {
    return "minuit";
  }

  if (h === 12) {
    return "midi";
  }

  return h === 1 ? "une heure" : `${feminine(h)} heures`;
}

function spell(prompt: SpellablePrompt): string {
  switch (prompt.kind) {
    case "time":
      // Minutes as numbers, never et quart, et demie or moins le quart (it would change the hour said).
      return prompt.minute === 0
        ? hour(prompt.hour)
        : `${hour(prompt.hour)} ${feminine(prompt.minute)}`;

    case "date": {
      const day = prompt.day === 1 ? "premier" : number(prompt.day);

      return `le ${day} ${MONTHS[prompt.month - 1]}`;
    }

    case "sum":
      return `${number(prompt.a)} ${prompt.opWord} ${number(prompt.b)}`;
    case "price":
      // The pack's currency is euros.
      return `${number(prompt.amount)} ${prompt.amount === 1 ? "euro" : "euros"}`;
    case "count":
      throw new Error("The French pack has no counters to count with");
  }
}

/** A French number prompt written out; a time on the 24-hour clock, as French says it. */
export const spellNumber: SpellNumber = (prompt) => ({
  text: spell(prompt),
  twelveHour: false,
});
