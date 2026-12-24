import type { PaintCutOffs } from "@fluency-arcade/core/features/gallery/paintedCells";
import { PICTURE_SIZE } from "@fluency-arcade/core/features/gallery/pictures";
import { type Topic, TOPICS } from "@fluency-arcade/core/packs/topics";

/**
 * Each topic's paint when the account last opened the gallery in this
 * browser (#1292), so the next visit can draw in what is new. Decoration
 * only: it holds pixel counts, never scores or word history. A topic with
 * none is on its first visit.
 */
export type SeenPaint = Partial<Record<Topic, PaintCutOffs>>;

/** One key per account and language pack, so a second account in this browser starts on its own first visit. */
export const seenKey = (userId: string, packId: string) =>
  `word-duel:gallery:${userId}:${packId}`;

const PIXELS = PICTURE_SIZE * PICTURE_SIZE;

const isCount = (v: unknown): v is number =>
  typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= PIXELS;

/** What `seenText` stores for one topic: its painted and sketched cut-offs. */
function cutOffsOf(v: unknown): PaintCutOffs | null {
  const counts: unknown[] = Array.isArray(v) ? v : [];

  if (counts.length !== 2) {
    return null;
  }

  const [painted, sketched] = counts;

  return isCount(painted) && isCount(sketched) && sketched >= painted
    ? { painted, sketched }
    : null;
}

/** The last visit's paint a stored string says, topic by topic; anything unreadable is left out, as on a first visit. */
export function parseSeen(raw: string | null): SeenPaint {
  let v: unknown;

  try {
    v = raw ? JSON.parse(raw) : null;
  } catch {
    return {};
  }

  if (typeof v !== "object" || v === null) {
    return {};
  }

  const stored: Partial<Record<string, unknown>> = { ...v };

  return Object.fromEntries(
    TOPICS.flatMap((topic) => {
      const at = cutOffsOf(stored[topic]);

      return at ? [[topic, at]] : [];
    }),
  );
}

/** The string stored for this visit's paint. */
export const seenText = (seen: SeenPaint): string =>
  JSON.stringify(
    Object.fromEntries(
      TOPICS.flatMap((topic) => {
        const at = seen[topic];

        return at ? [[topic, [at.painted, at.sketched]]] : [];
      }),
    ),
  );

/** The string stored under `key` (`seenKey`), for `parseSeen`; null when none or storage is blocked. */
export function storedSeen(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** Remembers this visit's paint under `key`. */
export function writeSeen(key: string, text: string): void {
  try {
    window.localStorage.setItem(key, text);
  } catch {
    // Blocked storage: every visit draws the pictures at once, as a first visit does.
  }
}
