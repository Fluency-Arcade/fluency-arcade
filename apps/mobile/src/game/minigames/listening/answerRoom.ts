/**
 * How Dance-off's answers fit under the floor (#1251): sizes worked out from
 * the text before it is drawn, so nothing moves as a sentence is built.
 * Plain functions with no React; loadable by `node --test`.
 */
import { graphemes } from "@fluency-arcade/core/lib/graphemes";

import { ems } from "../../../lib/ems.ts";

/** A meaning's type size at its largest, and the smallest it shrinks to. */
const PICK_FONT = { most: 20, least: 9 };

/** A line's height over its type size. */
export const LINE = 1.2;

/** The built sentence's type size, and the room its box keeps around it: padding and edges. */
export const BOX = { font: 20, padX: 10, padY: 4, minHeight: 52 };

/** Scripts written without spaces, which wrap between any two characters. */
const UNSPACED = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;

const widthOf = (text: string) =>
  graphemes(text).reduce((w, g) => w + ems(g), 0);

/** The text's parts a line can't break inside: its words, or each character of a script with no spaces. */
const unbreakable = (text: string) =>
  text.split(" ").flatMap((word) =>
    (UNSPACED.test(word) ? graphemes(word) : [word]).map((part, i) => ({
      width: widthOf(part),
      spaced: i === 0,
    })),
  );

/** The lines `text` wraps to in a line `room` ems wide; none (null) when a word is wider than the line. */
function linesOf(text: string, room: number): number | null {
  let lines = 1;
  let used = 0;

  for (const { width, spaced } of unbreakable(text)) {
    if (width > room) {
      return null;
    }

    const next = used + (spaced && used > 0 ? ems(" ") : 0) + width;

    if (next > room) {
      lines += 1;
      used = width;
    } else {
      used = next;
    }
  }

  return lines;
}

/**
 * The type size the four meanings share, as the web's: the largest at which
 * each fits its option's `width` and `height` with every word whole.
 * `fontScale` is the phone's own text size.
 */
export function pickFont(
  options: readonly string[],
  {
    width,
    height,
    fontScale,
  }: { width: number; height: number; fontScale: number },
): number {
  for (let font = PICK_FONT.most; font > PICK_FONT.least; font -= 1) {
    const size = font * fontScale;
    const fits = options.every((option) => {
      const lines = linesOf(option, width / size);

      return lines !== null && lines * size * LINE <= height;
    });

    if (fits) {
      return font;
    }
  }

  return PICK_FONT.least;
}

/** The built sentence's box, tall enough from the round's start for the whole `sentence`, so placing a tile never moves the ones under it. `width` is the box's room for text. */
export function boxHeight(
  sentence: string,
  width: number,
  fontScale: number,
): number {
  const size = BOX.font * fontScale;
  const lines = linesOf(sentence, width / size) ?? 1;

  // Its padding and 4px edges, above and below.
  return Math.max(BOX.minHeight, lines * size * LINE + 2 * (BOX.padY + 4));
}
