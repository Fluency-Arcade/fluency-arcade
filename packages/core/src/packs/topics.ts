/**
 * The topics every pack's words are tagged with (#593, ADR 0035), in the
 * TOPIC row's order. Plain data: their names are interface text
 * (`topics.names` in `src/i18n/en.ts`), not pack data.
 */
export const TOPICS = [
  "food",
  "home",
  "people",
  "body",
  "travel",
  "town",
  "work",
  "shopping",
  "nature",
  "free-time",
] as const;

export type Topic = (typeof TOPICS)[number];
