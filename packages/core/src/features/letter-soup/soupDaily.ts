/**
 * TODAY'S BOWL (#1290): the day's first Letter soup run in a pack at a
 * difficulty, the same pots for every player, with a bowl streak and a
 * result to share. The days are kept in the browser, never on the account.
 * Plain functions; relative imports keep it loadable by `node --test`.
 */
import { DIFFICULTIES, LETTER_SOUP_ID } from "../../config/game.ts";
import { LETTER_SOUP } from "../../config/letterSoup.ts";
import type { Difficulty } from "../../game/types.ts";
import { askableWords } from "../../packs/index.ts";
import type { LanguagePack, WordItem } from "../../packs/types.ts";
import { dayBefore } from "../daily/daily.ts";
import type { BowlResult } from "./soupRun.ts";

/**
 * What a browser keeps of TODAY'S BOWL in one pack: the last UTC day one was
 * finished (null before the first), the bowl streak as of that day, and the
 * difficulties finished on it.
 */
export interface SoupDays {
  lastDay: string | null;
  streak: number;
  done: Difficulty[];
}

/** A browser that has finished none. */
export const NO_DAYS: SoupDays = { lastDay: null, streak: 0, done: [] };

/** TODAY'S BOWL's seed: every player of the pack gets the same pots that UTC day at that difficulty. */
export const dailySeed = (
  packId: string,
  day: string,
  difficulty: Difficulty,
): string => `${LETTER_SOUP_ID}:${packId}:${day}:${difficulty}`;

/** TODAY'S BOWL's words, as its draw takes them: the pack's lower tiers for everyone, never the Wordbook, less the ones drawn. */
export const dailyWords =
  (pack: LanguagePack) =>
  (leftOut: ReadonlySet<string>): WordItem[] =>
    askableWords(pack).filter(
      (w) => w.tier <= LETTER_SOUP.dailyMaxTier && !leftOut.has(w.id),
    );

const DAY = /^\d{4}-\d{2}-\d{2}$/;

const isDifficulty = (d: unknown): d is Difficulty =>
  DIFFICULTIES.some((known) => known === d);

function isSoupDays(value: unknown): value is SoupDays {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const { lastDay, streak, done } = value as Partial<Record<string, unknown>>;

  return (
    typeof lastDay === "string" &&
    DAY.test(lastDay) &&
    Number.isInteger(streak) &&
    Number(streak) > 0 &&
    Array.isArray(done) &&
    done.every(isDifficulty)
  );
}

/** The days as stored (JSON), or none for nothing stored or anything that isn't them. */
export function soupDaysOf(raw: string | null): SoupDays {
  try {
    const value: unknown = JSON.parse(raw ?? "null");

    return isSoupDays(value) ? value : NO_DAYS;
  } catch {
    // Not JSON: stored by something else, so no days.
    return NO_DAYS;
  }
}

/** Whether a run started on `today` (a UTC day) at this difficulty is TODAY'S BOWL: none was finished there yet today. */
export const isTodaysBowl = (
  days: SoupDays,
  today: string,
  difficulty: Difficulty,
): boolean => days.lastDay !== today || !days.done.includes(difficulty);

/** The bowl streak to show on `today`: alive if a TODAY'S BOWL was finished today or yesterday, else 0. */
export const bowlStreak = (days: SoupDays, today: string): number =>
  days.lastDay === today || days.lastDay === dayBefore(today) ? days.streak : 0;

/** The days after a TODAY'S BOWL finished on `today`: one more day in a row, DAY 1 again over a missed day, and no more for a second difficulty the same day. */
export function afterTodaysBowl(
  days: SoupDays,
  today: string,
  difficulty: Difficulty,
): SoupDays {
  if (days.lastDay === today) {
    return days.done.includes(difficulty)
      ? days
      : { ...days, done: [...days.done, difficulty] };
  }

  return {
    lastDay: today,
    streak: bowlStreak(days, today) + 1,
    done: [difficulty],
  };
}

/** The words found over a run's bowls. */
export const wordsFound = (bowls: readonly BowlResult[]): number =>
  bowls.reduce((n, b) => n + b.found, 0);

/**
 * A run's result as text to share: the lines an app writes in the interface
 * language, around one row of squares per bowl in order, green for a word
 * found and red for one left, at most `LETTER_SOUP.shareRows` rows and then
 * how many more (`+3`).
 */
export function shareText(
  lines: { title: string; about: string; summary: string; url: string },
  bowls: readonly BowlResult[],
): string {
  const more = bowls.length - LETTER_SOUP.shareRows;

  return [
    lines.title,
    lines.about,
    ...bowls
      .slice(0, LETTER_SOUP.shareRows)
      .map((b) => "🟩".repeat(b.found) + "🟥".repeat(b.left)),
    ...(more > 0 ? [`+${more}`] : []),
    lines.summary,
    lines.url,
  ].join("\n");
}

/**
 * A UTC day ("2026-12-24") as the shared result names it, "24 DEC": the day
 * before the short month in the interface language `lang`, as the Wordbook
 * card's dates read (`dayDateText`).
 */
export function shareDay(day: string, lang: string): string {
  const parts = new Intl.DateTimeFormat(lang, {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).formatToParts(new Date(`${day}T00:00:00Z`));
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? "";

  return `${part("day")} ${part("month")}`.toUpperCase();
}
