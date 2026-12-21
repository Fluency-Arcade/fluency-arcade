/**
 * Language pack types, inferred from the schemas in `./schema.ts` (see there
 * for field docs).
 *
 * A pack is a folder of JSON data files (see `src/packs/ko-en/`). Game code
 * only ever talks to the `LanguagePack` shape below, never to a specific
 * language, so adding a language means adding a folder and one registry line.
 * Only types are imported from the schemas, so zod never reaches the browser.
 */
import type { z } from "zod";

import type {
  courseScenesSchema,
  courseSchema,
  gapPromptSchema,
  grammarItemSchema,
  languagePackSchema,
  layerSchema,
  matchingSettingsSchema,
  packMetaSchema,
  phraseItemSchema,
  scenesSchema,
  scriptLettersSchema,
  scriptTonesSchema,
  wordItemSchema,
  wordNotesSchema,
} from "./schema.ts";

/** Marker used inside gap sentences to show where the blank goes. */
export const GAP_MARKER = "___";

export type PackMeta = z.infer<typeof packMetaSchema>;
export type LanguageInfo = PackMeta["target"];
export type TextDirection = LanguageInfo["dir"];
export type Script = LanguageInfo["script"];
export type MatchingSettings = z.infer<typeof matchingSettingsSchema>;

/** Items: what the player learns. Word history is kept per item id. */
export type WordItem = z.infer<typeof wordItemSchema>;
export type GrammarItem = z.infer<typeof grammarItemSchema>;
export type PhraseItem = z.infer<typeof phraseItemSchema>;
export type Item = WordItem | GrammarItem | PhraseItem;

/** Prompts: one way of asking about an item, named by `tests`. */
export type GapPrompt = z.infer<typeof gapPromptSchema>;

export type LanguagePack = z.infer<typeof languagePackSchema>;

/**
 * What every screen has at once: the pack's meta, feedback phrases and matching
 * settings. Words, gaps, grammar points and phrases load apart (`PackContent`) for the
 * chosen language only, so no screen bundles every pack's.
 */
/** A story mode scene (#594) and one of its lines. */
export type Scene = z.infer<typeof scenesSchema>[number];
export type SceneLine = Scene["lines"][number];

/** One letter of a pack's script lesson (#995). */
export type ScriptLetter = z.infer<typeof scriptLettersSchema>[number];
/** A pack's tones, taught before its script lesson's letters, and the letters their drill plays (#1045). */
export type ScriptTones = z.infer<typeof scriptTonesSchema>;
/** One tone a pack's script lesson teaches first (#1045). */
export type ScriptTone = ScriptTones["tones"][number];

export type WordNote = z.infer<typeof wordNotesSchema>[number];

type ContentKey = "words" | "gaps" | "grammar" | "phrases";
export type PackShell = Omit<LanguagePack, ContentKey>;
export type PackContent = Pick<LanguagePack, ContentKey>;

/** A shared course and a translation layer (#402), joined by the registry into a pack (`./course.ts`). */
export type Course = z.infer<typeof courseSchema>;
export type CourseScene = z.infer<typeof courseScenesSchema>[number];
export type Layer = z.infer<typeof layerSchema>;
