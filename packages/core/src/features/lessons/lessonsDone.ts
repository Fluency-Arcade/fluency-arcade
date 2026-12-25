/**
 * The word lessons a player has done (#1299), as one browser keeps them:
 * lesson numbers (from 1) by topic, one stored value per pack and player.
 * Not on the account: an account's real progress is its word history, which
 * the drill feeds.
 */
import { type Topic, TOPICS } from "../../packs/topics.ts";

/** The lessons done in a pack, by topic: each topic's lesson numbers, in order, each once. A topic with none is left out. */
export type LessonsDone = Partial<Record<Topic, number[]>>;

/**
 * The browser storage key for a pack's done lessons: a guest's, or one
 * account's (`userId`), so two players on one browser never share squares.
 * A guest's lessons stay the guest's after signing in.
 */
export const lessonsDoneKey = (packId: string, userId: string | null): string =>
  `word-duel:lessons:${packId}:${userId == null ? "guest" : `account:${userId}`}`;

const isLessonNumber = (v: unknown): v is number =>
  typeof v === "number" && Number.isSafeInteger(v) && v >= 1;

/** A stored string as done lessons; anything unreadable, an unknown topic or a value that isn't a lesson number is dropped. */
export function parseLessonsDone(raw: string | null): LessonsDone {
  let stored: unknown;

  try {
    stored = raw ? JSON.parse(raw) : null;
  } catch {
    return {};
  }

  if (typeof stored !== "object" || stored === null) {
    return {};
  }

  const done: LessonsDone = {};

  for (const topic of TOPICS) {
    const numbers: unknown = (stored as Partial<Record<Topic, unknown>>)[topic];

    if (Array.isArray(numbers)) {
      done[topic] = [...new Set(numbers.filter(isLessonNumber))].sort(
        (a, b) => a - b,
      );
    }
  }

  return done;
}

/** The done lessons with the topic's lesson `n` (from 1) finished. */
export function withLessonDone(
  done: LessonsDone,
  topic: Topic,
  n: number,
): LessonsDone {
  return {
    ...done,
    [topic]: [...new Set([...(done[topic] ?? []), n])].sort((a, b) => a - b),
  };
}

/** How many of a topic's `count` lessons are done; stored numbers past them (the topic's words changed) don't count. */
export const doneIn = (
  done: readonly number[] | undefined,
  count: number,
): number => (done ?? []).filter((n) => n <= count).length;

/** How a topic tile's lesson square shows: done, the next one to do, or still to do. */
export type LessonSquare = "done" | "next" | "todo";

/** A topic tile's lesson squares, one per lesson: done ones, the first not done as the next, the rest to do. */
export function lessonSquares(
  done: readonly number[] | undefined,
  count: number,
): LessonSquare[] {
  const squares = Array.from({ length: count }, (_, i): LessonSquare =>
    done?.includes(i + 1) ? "done" : "todo",
  );
  const next = squares.indexOf("todo");

  return squares.map((s, i) => (i === next ? "next" : s));
}

/** The lesson (from 1) a topic opens on: its first not done, or the first again once all `count` are. */
export const nextLesson = (
  done: readonly number[] | undefined,
  count: number,
): number => lessonSquares(done, count).indexOf("next") + 1 || 1;
