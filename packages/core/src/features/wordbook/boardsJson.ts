import { isCount, isRecord } from "../../lib/jsonGuards.ts";
import { TOPICS } from "../../packs/topics.ts";
import type { DueItem } from "./dueToday.ts";
import { FOCUS_KINDS, type FocusKind } from "./focusKinds.ts";
import type { ProgressWeek } from "./progressWeeks.ts";
import type { TroubleWord } from "./troubleWords.ts";
import type { WeakTopic } from "./weakestTopic.ts";
import { WEAK_WAYS, type WeakWay } from "./weakWay.ts";
import type { FocusToday, WordbookBoards } from "./wordbook.ts";

const isFocusKind = (v: unknown): v is FocusKind =>
  FOCUS_KINDS.some((k) => k === v);

const isWeek = (v: unknown): v is ProgressWeek =>
  isRecord(v) && isCount(v.solid) && (v.right === null || isCount(v.right));

const isDueItem = (v: unknown): v is DueItem =>
  isRecord(v) &&
  typeof v.itemId === "string" &&
  typeof v.recall === "number" &&
  (v.missKind === null || isFocusKind(v.missKind));

const isTroubleWord = (v: unknown): v is TroubleWord =>
  isRecord(v) &&
  typeof v.itemId === "string" &&
  isCount(v.right) &&
  isCount(v.total) &&
  isCount(v.missedLast);

const isWeakTopic = (v: unknown): v is WeakTopic =>
  isRecord(v) &&
  TOPICS.some((topic) => topic === v.topic) &&
  isCount(v.solid) &&
  isCount(v.total);

const isPercent = (v: unknown) => isCount(v) && v <= 100;

const isWeakWay = (v: unknown): v is WeakWay =>
  isRecord(v) &&
  WEAK_WAYS.some((way) => way === v.way) &&
  isPercent(v.right) &&
  isPercent(v.rest);

/** FOCUS TODAY but its weak way, which a server from before TRIPS YOU UP (#1211) leaves out. */
const isTodayRest = (
  v: unknown,
): v is Omit<FocusToday, "weakWay"> & { weakWay?: unknown } =>
  isRecord(v) &&
  Array.isArray(v.due) &&
  v.due.every(isDueItem) &&
  isCount(v.answerMs) &&
  Array.isArray(v.trouble) &&
  v.trouble.every(isTroubleWord) &&
  (v.weakTopic === null || isWeakTopic(v.weakTopic));

/**
 * FOCUS TODAY, a weak way sent null, not at all, or in a shape this core
 * doesn't know (a way a later release adds) read as none, so only TRIPS
 * YOU UP is left out; undefined when the rest doesn't read.
 */
function todayFromJson(v: unknown): FocusToday | undefined {
  if (!isTodayRest(v)) {
    return undefined;
  }

  return { ...v, weakWay: isWeakWay(v.weakWay) ? v.weakWay : null };
}

/** FOCUS TODAY and PROGRESS as the mobile app's Wordbook route sends them; null when they don't read. */
export function boardsFromJson(v: unknown): WordbookBoards | null {
  if (!isRecord(v) || !Array.isArray(v.weeks) || !v.weeks.every(isWeek)) {
    return null;
  }

  if (v.today === null) {
    return { weeks: v.weeks, today: null };
  }

  const today = todayFromJson(v.today);

  return today ? { weeks: v.weeks, today } : null;
}
