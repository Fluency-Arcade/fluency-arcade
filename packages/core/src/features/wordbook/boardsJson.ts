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

const isToday = (v: unknown): v is FocusToday =>
  isRecord(v) &&
  Array.isArray(v.due) &&
  v.due.every(isDueItem) &&
  isCount(v.answerMs) &&
  Array.isArray(v.trouble) &&
  v.trouble.every(isTroubleWord) &&
  (v.weakTopic === null || isWeakTopic(v.weakTopic)) &&
  (v.weakWay === null || isWeakWay(v.weakWay));

/** Whether the mobile app's Wordbook route sent FOCUS TODAY and PROGRESS in the shape this core reads. */
export const isBoards = (v: unknown): v is WordbookBoards =>
  isRecord(v) &&
  Array.isArray(v.weeks) &&
  v.weeks.every(isWeek) &&
  (v.today === null || isToday(v.today));
