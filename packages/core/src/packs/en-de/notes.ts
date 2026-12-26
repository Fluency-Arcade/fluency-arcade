import type { WordNote } from "../types.ts";
import wordNotes from "./notes.json" with { type: "json" };

/** The pack's word notes, loaded only when asked, as `ko-en/notes.ts` says. */
export const notes: WordNote[] = wordNotes;
