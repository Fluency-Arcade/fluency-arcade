/**
 * The Korean pack's number spelling (#878, ADR 0034): a number prompt
 * written out as Korean says it, 오후 세 시 사십오 분, 십이월 십사일, 삼만
 * 이천오백 원, 사과 세 개. Hand-written because no platform spells numbers
 * out (`Intl` has no spell-out) and core must stay Hermes-safe: plain string
 * code from the prompt's fields.
 */
import type {
  SpellablePrompt,
  SpellNumber,
} from "../../game/minigames/numbers/spelling.ts";

/** Sino-Korean digits 1–9. */
const SINO = ["", "일", "이", "삼", "사", "오", "육", "칠", "팔", "구"];

/** A four-digit group's places, thousands first. */
const PLACES = ["천", "백", "십", ""];

/** One to 9,999 in Sino-Korean, with no 일 before 십, 백 or 천: 천백, 구천구백. */
function sinoGroup(n: number): string {
  const digits = String(n).padStart(4, "0");

  return PLACES.map((place, i) => {
    const d = Number(digits[i]);

    if (d === 0) {
      return "";
    }

    return (d === 1 && place ? "" : SINO[d]) + place;
  }).join("");
}

/** A whole number from 1 in Sino-Korean, spaced by 만 units with no 일 before 만: 삼만 이천오백, 만 천. */
function sino(n: number): string {
  const man = Math.floor(n / 10_000);
  const rest = n % 10_000;
  const manPart = man === 0 ? "" : (man === 1 ? "" : sinoGroup(man)) + "만";

  return [manPart, rest === 0 ? "" : sinoGroup(rest)].filter(Boolean).join(" ");
}

/** Native Korean units 1–9 in their form before a counter (한 개, 두 시). */
const NATIVE = [
  "",
  "한",
  "두",
  "세",
  "네",
  "다섯",
  "여섯",
  "일곱",
  "여덟",
  "아홉",
];

/** Native Korean tens: 열, 스물, 서른. */
const NATIVE_TENS = ["", "열", "스물", "서른"];

/** One to 39 in native Korean, in the form before a counter: 한, 열한, 스무, 스물한, 서른. */
function native(n: number): string {
  if (n === 20) {
    return "스무";
  }

  return NATIVE_TENS[Math.floor(n / 10)] + NATIVE[n % 10];
}

/** 유월 and 시월 drop their number's last sound; every other month is its number and 월. */
const month = (m: number) =>
  m === 6 ? "유월" : m === 10 ? "시월" : `${sino(m)}월`;

function spell(prompt: SpellablePrompt): string {
  switch (prompt.kind) {
    case "time": {
      const { hour, minute } = prompt;
      const halfDay = hour < 12 ? "오전" : "오후";
      const said = `${halfDay} ${native(((hour + 11) % 12) + 1)} 시`;

      return minute === 0 ? said : `${said} ${sino(minute)} 분`;
    }

    case "date":
      return `${month(prompt.month)} ${sino(prompt.day)}일`;
    case "sum":
      return `${sino(prompt.a)} ${prompt.opWord} ${sino(prompt.b)}`;
    case "price":
      // The pack's currency is won.
      return `${sino(prompt.amount)} 원`;
    case "count":
      return `${prompt.word} ${native(prompt.count)} ${prompt.counter}`;
  }
}

/** A Korean number prompt written out; a time on the 12-hour clock, as Korean says it. */
export const spellNumber: SpellNumber = (prompt) => ({
  text: spell(prompt),
  twelveHour: prompt.kind === "time",
});
