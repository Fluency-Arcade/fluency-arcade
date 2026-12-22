import type { Layer } from "../types.ts";
import gaps from "./gaps.json" with { type: "json" };
import grammar from "./grammar.json" with { type: "json" };
import phrases from "./phrases.json" with { type: "json" };
import words from "./words.json" with { type: "json" };

/**
 * The shared English course's words, gaps, grammar points and phrases in
 * Japanese (#402): the layer's side, which the registry joins with the course
 * (`joinContent`, ADR 0036). A module of its own, so the registry loads it
 * only for a pack in use (`loadPack`). The JSON is cast, not parsed:
 * `pnpm check:packs` validates it.
 */
export const layer = { words, gaps, grammar, phrases } as Pick<
  Layer,
  "words" | "gaps" | "grammar" | "phrases"
>;
