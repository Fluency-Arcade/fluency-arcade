/**
 * How Dance-off's answers fit under the floor (#1251): the strip's sizes,
 * and the type size the four meanings share. Plain values and functions
 * with no React; loadable by `node --test`.
 */
import { graphemes } from "@fluency-arcade/core/lib/graphemes";

import { ems } from "../../../lib/ems.ts";

/** A meaning's type size at its largest, and the smallest it shrinks to. */
const PICK_FONT = { most: 20, least: 9 };

/** A line's height over its type size. */
const LINE = 1.2;

/** The strip's room at the sides. */
export const STRIP_PAD = 10;

/** The strip's parts as BUILD stacks them before the first round, which PICK's options match in height: the sentence's box, a row of tiles, and a narrow phone's UNDO and CHECK, each with the space above it. */
export const BUILD = {
  box: 52,
  tiles: { above: 8, height: 48 },
  foot: { above: 10, height: 44 },
};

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
 * each fits its option's `width` and `height` with every word whole. It is
 * estimated, as one size for four texts can't come from React Native's
 * layout of any one of them.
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
