import type {
  GapPrompt,
  GrammarItem,
  PackContent,
  PhraseItem,
  WordItem,
} from "../types.ts";
import gaps from "./gaps.json" with { type: "json" };
import grammar from "./grammar.json" with { type: "json" };
import phrases from "./phrases.json" with { type: "json" };
import words from "./words.json" with { type: "json" };

/**
 * The pack's words, gaps, grammar points and phrases, the bulk of it: a module of its own, so the
 * registry loads it only for a pack in use (`loadPack`).
 */
export const content: PackContent = {
  words: words as WordItem[],
  gaps: gaps as GapPrompt[],
  grammar: grammar as GrammarItem[],
  phrases: phrases as PhraseItem[],
};
