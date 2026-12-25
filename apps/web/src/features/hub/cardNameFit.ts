import { graphemes } from "@fluency-arcade/core/lib/graphemes";

/** A Latin capital's width in the pixel font, in ems; a Korean, Japanese or Chinese character is a full square. */
const LATIN_EM = 0.58;
/** From here on (CJK radicals, kana, Hangul, ideographs) a character is a full square. */
const WIDE_FROM = 0x2e80;

const emOf = (ch: string) =>
  (ch.codePointAt(0) ?? 0) >= WIDE_FROM ? 1 : LATIN_EM;

/**
 * The room a row of hub cards' names needs: the widest name's characters
 * (for its letter spacing) and its width in ems, as the CSS variables
 * `.cardName` sizes its text by, so one row's cards share one text size
 * and a language with a long name gets a smaller one (round 77).
 */
export function cardNameFit(names: readonly string[]) {
  let chars = 0;
  let em = 0;

  for (const name of names) {
    const letters = graphemes(name);
    const width = letters.reduce((sum, ch) => sum + emOf(ch), 0);

    if (width > em) {
      chars = letters.length;
      em = width;
    }
  }

  return { "--name-chars": chars, "--name-em": Number(em.toFixed(2)) };
}
