import type { Course } from "../types.ts";
import gaps from "./gaps.json" with { type: "json" };
import grammar from "./grammar.json" with { type: "json" };
import phrases from "./phrases.json" with { type: "json" };
import words from "./words.json" with { type: "json" };

/**
 * The shared English course (#402): the English side of every course that
 * teaches English, with no base-language text. Each base language's layer
 * (`../en-<base>/`) joins it in its own content chunk (`../course.ts`). The
 * JSON is cast, not parsed: `pnpm check:packs` validates it.
 */
export const course = {
  words: words as Course["words"],
  gaps: gaps as Course["gaps"],
  grammar: grammar as Course["grammar"],
  phrases: phrases as Course["phrases"],
};
