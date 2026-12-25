/**
 * The word types a pack's words are tagged with (#1204, ADR 0038), judged by
 * the word's class in the target language in the meaning its `base` names:
 * Korean descriptive verbs (젊다 "young") are adjectives. `other` is the rest:
 * adverbs, pronouns, numbers, question words, prepositions, conjunctions and
 * interjections.
 */
export const WORD_TYPES = ["noun", "verb", "adjective", "other"] as const;
export type WordType = (typeof WORD_TYPES)[number];
