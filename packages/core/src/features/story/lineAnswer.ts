/** Spaces and full stops, which a story line typed at Hard doesn't count (#594). */
const SPACING = /[\s.]/gu;

/** A typed story line without its spaces and full stops. */
export const withoutSpacing = (text: string): string =>
  text.replace(SPACING, "");
