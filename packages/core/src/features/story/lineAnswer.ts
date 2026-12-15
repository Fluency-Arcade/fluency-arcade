/** Spaces and full stops, the ideographic one too, which a story line typed at Hard and a sentence typed in Listening don't count (#594, #804). */
const SPACING = /[\s.。]/gu;

/** A typed story line without its spaces and full stops. */
export const withoutSpacing = (text: string): string =>
  text.replace(SPACING, "");
