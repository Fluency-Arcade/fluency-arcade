/** Spaces and full stops, the ideographic one too, which a story line typed at Hard and a sentence typed in Listening don't count (#594, #804). */
const SPACING = /[\s.。]/gu;

/**
 * The sentence punctuation a player can't hear, which Listening doesn't count
 * on top of spacing (#822): question and exclamation marks, the Spanish
 * opening ones, commas, semicolons, colons, the ellipsis, quotes and their
 * full-width forms. Apostrophes and hyphens are spelling, so they count.
 */
const UNHEARD = /[?¿!¡,;:…«»"“”„？！，、；：]/gu;

/** A typed story line without its spaces and full stops. */
export const withoutSpacing = (text: string): string =>
  text.replace(SPACING, "");

/** A sentence built in Dance-off without its spaces, full stops and the punctuation you can't hear. */
export const withoutUnheard = (text: string): string =>
  withoutSpacing(text).replace(UNHEARD, "");
