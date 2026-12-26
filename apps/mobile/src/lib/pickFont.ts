import { graphemes } from "@fluency-arcade/core/lib/graphemes";

import { ems } from "./ems.ts";

/** A line's height over its type size. */
const LINE = 1.2;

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
 * The type size a few texts share (Dance-off's four meanings, a word
 * lesson's four answers, or its one prompt): the largest, from `most` down to
 * `least`, at which each fits `width` and `height` with every word whole. It
 * is estimated: one size for several texts can't come from React Native's
 * layout of any one of them, and its own shrinking breaks a word that is
 * wider than the line. `fontScale` is the phone's own text size.
 */
export function pickFont(
  texts: readonly string[],
  {
    width,
    height,
    fontScale,
    most,
    least,
  }: {
    width: number;
    height: number;
    fontScale: number;
    most: number;
    least: number;
  },
): number {
  for (let font = most; font > least; font -= 1) {
    const size = font * fontScale;
    const fits = texts.every((text) => {
      const lines = linesOf(text, width / size);

      return lines !== null && lines * size * LINE <= height;
    });

    if (fits) {
      return font;
    }
  }

  return least;
}
