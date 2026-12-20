import { joinContent } from "../course.ts";
import { course } from "../en/course.ts";
import type { PackContent } from "../types.ts";
import gaps from "./gaps.json" with { type: "json" };
import grammar from "./grammar.json" with { type: "json" };
import phrases from "./phrases.json" with { type: "json" };
import words from "./words.json" with { type: "json" };

/**
 * The shared English course in Korean (#402): its words, gaps, grammar points
 * and phrases with this layer's meanings and translations, the bulk of the
 * pack: a module of its own, so the registry loads it only for a pack in use
 * (`loadPack`).
 */
export const content: PackContent = joinContent(course, {
  words,
  gaps,
  grammar,
  phrases,
});
