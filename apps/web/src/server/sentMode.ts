/**
 * The modes a browser may send a duel to word history in (ADR 0008, #452).
 * No database here; relative imports keep it loadable by `node --test`.
 */
import type { DUEL_MODES } from "./schema.ts";

/** A solo duel, or a story game (#594). */
export const SENT_MODES = [
  "solo",
  "story",
] as const satisfies readonly (typeof DUEL_MODES)[number][];
