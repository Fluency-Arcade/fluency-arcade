/**
 * The groups a pack's grammar points belong to (#1204, ADR 0038), one list
 * every pack shares; a pack has no points in a group it doesn't need.
 */
export const GRAMMAR_GROUPS = [
  "particles",
  "verb-forms",
  "noun-forms",
  "pronouns",
  "prepositions",
  "counters",
  "patterns",
] as const;
export type GrammarGroup = (typeof GRAMMAR_GROUPS)[number];
