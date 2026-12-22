import enEsFeedback from "./en-es/feedback.json" with { type: "json" };
import enEsMatching from "./en-es/matching.json" with { type: "json" };
import enEsMeta from "./en-es/meta.json" with { type: "json" };
import enFrFeedback from "./en-fr/feedback.json" with { type: "json" };
import enFrMatching from "./en-fr/matching.json" with { type: "json" };
import enFrMeta from "./en-fr/meta.json" with { type: "json" };
import enJaFeedback from "./en-ja/feedback.json" with { type: "json" };
import enJaMatching from "./en-ja/matching.json" with { type: "json" };
import enJaMeta from "./en-ja/meta.json" with { type: "json" };
import enKoFeedback from "./en-ko/feedback.json" with { type: "json" };
import enKoMeta from "./en-ko/meta.json" with { type: "json" };
import enPlFeedback from "./en-pl/feedback.json" with { type: "json" };
import enPlMatching from "./en-pl/matching.json" with { type: "json" };
import enPlMeta from "./en-pl/meta.json" with { type: "json" };
import { englishCourse } from "./englishCourse.ts";
import type { PackEntry } from "./index.ts";
import type { Layer, MatchingSettings } from "./types.ts";

/**
 * The courses that teach English, one per base language (ADR 0036): the
 * shared course (`en/`) joined with each base's translation layer
 * (`en-<base>/`). Kept apart from `index.ts` so adding a base language does
 * not grow the registry file; the registry spreads them into its packs.
 */
export const ENGLISH_COURSES: Record<string, PackEntry> = {
  "en-ko": englishCourse(
    { meta: enKoMeta as Layer["meta"], feedback: enKoFeedback },
    () => import("./en-ko/content.ts"),
    () => import("./en-ko/story.ts"),
  ),
  "en-es": englishCourse(
    {
      meta: enEsMeta as Layer["meta"],
      feedback: enEsFeedback,
      matching: enEsMatching as MatchingSettings,
    },
    () => import("./en-es/content.ts"),
    () => import("./en-es/story.ts"),
  ),
  "en-fr": englishCourse(
    {
      meta: enFrMeta as Layer["meta"],
      feedback: enFrFeedback,
      matching: enFrMatching as MatchingSettings,
    },
    () => import("./en-fr/content.ts"),
    () => import("./en-fr/story.ts"),
  ),
  "en-pl": englishCourse(
    {
      meta: enPlMeta as Layer["meta"],
      feedback: enPlFeedback,
      matching: enPlMatching as MatchingSettings,
    },
    () => import("./en-pl/content.ts"),
    () => import("./en-pl/story.ts"),
  ),
  "en-ja": englishCourse(
    {
      meta: enJaMeta as Layer["meta"],
      feedback: enJaFeedback,
      matching: enJaMatching as MatchingSettings,
    },
    () => import("./en-ja/content.ts"),
    () => import("./en-ja/story.ts"),
  ),
};
