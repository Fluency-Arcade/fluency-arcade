/**
 * The Spanish pack's number spelling (#880, ADR 0034): a number prompt
 * written out as Spanish says it, las tres y cuarenta y cinco de la tarde,
 * el catorce de diciembre, siete más cinco, veintiún euros. Hand-written
 * because no platform spells numbers out (`Intl` has no spell-out) and core
 * must stay Hermes-safe: plain string code from the prompt's fields.
 */
import type {
  SpellablePrompt,
  SpellNumber,
} from "../../game/minigames/numbers/spelling.ts";

/** Zero to 30, each one word with its accents. */
const UP_TO_30 = [
  "cero",
  "uno",
  "dos",
  "tres",
  "cuatro",
  "cinco",
  "seis",
  "siete",
  "ocho",
  "nueve",
  "diez",
  "once",
  "doce",
  "trece",
  "catorce",
  "quince",
  "dieciséis",
  "diecisiete",
  "dieciocho",
  "diecinueve",
  "veinte",
  "veintiuno",
  "veintidós",
  "veintitrés",
  "veinticuatro",
  "veinticinco",
  "veintiséis",
  "veintisiete",
  "veintiocho",
  "veintinueve",
  "treinta",
];

/** The tens from 30, said before y and the unit: treinta y cuatro. */
const TENS = [
  "",
  "",
  "",
  "treinta",
  "cuarenta",
  "cincuenta",
  "sesenta",
  "setenta",
  "ochenta",
  "noventa",
];

/** Zero to 100 standing alone, as minutes, days and sums say it: uno, veintiuno, treinta y uno, cien. */
function standalone(n: number): string {
  if (n === 100) {
    return "cien";
  }

  if (n <= 30) {
    return UP_TO_30[n];
  }

  const unit = n % 10;
  const tens = TENS[Math.floor(n / 10)];

  return unit === 0 ? tens : `${tens} y ${UP_TO_30[unit]}`;
}

/** A number before a masculine noun: uno ends as un, and veintiuno as veintiún (un euro, treinta y un euros). */
function beforeNoun(n: number): string {
  return n === 21 ? "veintiún" : standalone(n).replace(/uno$/, "un");
}

const MONTHS = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

/** The part of day a 24-hour hour falls in: night runs to 0:59, the small hours to 5:59, noon is 12:00–12:59. */
function partOfDay(hour: number): string {
  if (hour === 0 || hour >= 21) {
    return "de la noche";
  }

  if (hour < 6) {
    return "de la madrugada";
  }

  if (hour < 12) {
    return "de la mañana";
  }

  return hour === 12 ? "del mediodía" : "de la tarde";
}

/** The minutes after the hour, never with menos (it would change the hour said): en punto, y cuarto, y media, y cinco. */
function minutes(minute: number): string {
  if (minute === 0) {
    return "en punto";
  }

  if (minute === 15) {
    return "y cuarto";
  }

  return minute === 30 ? "y media" : `y ${standalone(minute)}`;
}

function spell(prompt: SpellablePrompt): string {
  switch (prompt.kind) {
    case "time": {
      const hour = ((prompt.hour + 11) % 12) + 1;
      const said = hour === 1 ? "la una" : `las ${standalone(hour)}`;

      return `${said} ${minutes(prompt.minute)} ${partOfDay(prompt.hour)}`;
    }

    case "date":
      return `el ${standalone(prompt.day)} de ${MONTHS[prompt.month - 1]}`;
    case "sum":
      return `${standalone(prompt.a)} ${prompt.opWord} ${standalone(prompt.b)}`;
    case "price":
      // The pack's currency is euros.
      return `${beforeNoun(prompt.amount)} ${prompt.amount === 1 ? "euro" : "euros"}`;
    case "count":
      throw new Error("The Spanish pack has no counters to count with");
  }
}

/** A Spanish number prompt written out; a time on the 12-hour clock, as Spanish says it. */
export const spellNumber: SpellNumber = (prompt) => ({
  text: spell(prompt),
  twelveHour: prompt.kind === "time",
});
