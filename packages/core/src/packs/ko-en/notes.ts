import type { WordNote } from "../types.ts";
import wordNotes from "./notes.json" with { type: "json" };

/**
 * The pack's word notes, in a module of their own so the registry loads them
 * only when asked (`loadWordNotes`). Imported statically here, as
 * `content.ts` does: the mobile app's bundler (Metro) takes no import
 * attributes on a dynamic `import()`.
 */
export const notes: WordNote[] = wordNotes;
