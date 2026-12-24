/**
 * How a picture fills (#1292): the share of a topic's words that are SOLID
 * is painted, the share met beyond that is sketched in pencil, and the rest
 * of the canvas is blank, all in the picture's paint order.
 */
import type { Topic } from "../../packs/topics.ts";
import { paintOrder, type PaintPixel } from "./paintOrder.ts";
import { PICTURE_SIZE } from "./pictures.ts";

const PIXELS = PICTURE_SIZE * PICTURE_SIZE;

/** A topic's words: all its askable ones, those met (answered outside Typing race) and those painted (SOLID now, so met too). */
export interface TopicWords {
  words: number;
  met: number;
  painted: number;
}

/** Where a picture's paint and pencil end, in pixels of its paint order: the first `painted` are in colour, those up to `sketched` in pencil. */
export interface PaintCutOffs {
  painted: number;
  sketched: number;
}

/**
 * The two cut-offs for a topic's words. Each is the words' share of the
 * pixels, rounded down, so the picture is finished only when every word is
 * SOLID and fully sketched only when every word is met; and at least one
 * pixel, so the first word shows however many the topic has.
 */
export function paintCutOffs({
  words,
  met,
  painted,
}: TopicWords): PaintCutOffs {
  if (words <= 0) {
    return { painted: 0, sketched: 0 };
  }

  const share = (n: number) => Math.floor((PIXELS * n) / words);
  const paint = painted > 0 ? Math.max(1, share(painted)) : 0;
  // A met word that isn't SOLID shows as pencil past the paint.
  const pencil = Math.max(share(met), paint + (met > painted ? 1 : 0));
  // The last pixel waits for the last word.
  const sketched = met < words ? Math.min(pencil, PIXELS - 1) : pencil;

  return { painted: paint, sketched: Math.max(sketched, paint) };
}

export type CellState = "painted" | "sketched" | "blank";

/** A pixel as the gallery draws it: its state, and its place among the pixels new since the last visit (they draw in one at a time, in this order); null when it isn't new. */
export interface PaintedCell extends PaintPixel {
  state: CellState;
  newAt: number | null;
}

/**
 * The topic's picture at `now`, pixel by pixel in paint order. A pixel is
 * new when it is painted or sketched beyond `seen`, the cut-offs of the last
 * visit; with no last visit (null) nothing is. A pixel back in pencil
 * because its word left SOLID isn't new.
 */
export function paintedCells(
  topic: Topic,
  now: PaintCutOffs,
  seen: PaintCutOffs | null,
): PaintedCell[] {
  let fresh = 0;

  return paintOrder(topic).map((pixel, i) => {
    const state: CellState =
      i < now.painted ? "painted" : i < now.sketched ? "sketched" : "blank";
    const isNew =
      seen !== null &&
      ((state === "painted" && i >= seen.painted) ||
        (state === "sketched" && i >= seen.sketched));

    return { ...pixel, state, newAt: isNew ? fresh++ : null };
  });
}

/** A finished picture: every word of its topic is painted. */
export const isFinished = ({ words, painted }: TopicWords): boolean =>
  words > 0 && painted === words;
