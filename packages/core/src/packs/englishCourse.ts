import { joinContent, joinScenes, joinShell } from "./course.ts";
import enMatching from "./en/matching.json" with { type: "json" };
import enMeta from "./en/meta.json" with { type: "json" };
import { spellNumber as spellEnglish } from "./en/numberWords.ts";
import type { PackEntry } from "./index.ts";
import type { Course, Layer, MatchingSettings, WordNote } from "./types.ts";

/**
 * An English course for one base language: the shared course (`en/`) joined
 * with the base's translation layer in its loaders (ADR 0036). The layer's
 * modules are passed as plain `import()`s, which every bundler takes.
 */
export function englishCourse(
  layer: Pick<Layer, "meta" | "feedback" | "matching">,
  content: () => Promise<{
    layer: Pick<Layer, "words" | "gaps" | "grammar" | "phrases">;
  }>,
  story: () => Promise<{ layerScenes: Layer["scenes"] }>,
  notes: () => Promise<{ notes: WordNote[] }>,
): PackEntry {
  return {
    shell: joinShell(
      {
        meta: enMeta as Course["meta"],
        matching: enMatching as MatchingSettings,
      },
      layer,
    ),
    loadContent: async () =>
      joinContent(
        (await import("./en/course.ts")).course,
        (await content()).layer,
      ),
    loadNotes: async () => (await notes()).notes,
    loadScenes: async () =>
      joinScenes(
        (await import("./en/story.ts")).courseScenes,
        (await story()).layerScenes,
      ),
    loadMadeUp: async () => (await import("./en/madeUp.ts")).madeUp,
    spellNumber: spellEnglish,
  };
}
