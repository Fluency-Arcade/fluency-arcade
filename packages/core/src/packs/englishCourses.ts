import enDeFeedback from "./en-de/feedback.json" with { type: "json" };
import enDeMatching from "./en-de/matching.json" with { type: "json" };
import enDeMeta from "./en-de/meta.json" with { type: "json" };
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
import enZhFeedback from "./en-zh/feedback.json" with { type: "json" };
import enZhMatching from "./en-zh/matching.json" with { type: "json" };
import enZhMeta from "./en-zh/meta.json" with { type: "json" };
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
    () => import("./en-ko/notes.ts"),
  ),
  "en-es": englishCourse(
    {
      meta: enEsMeta as Layer["meta"],
      feedback: enEsFeedback,
      matching: enEsMatching as MatchingSettings,
    },
    () => import("./en-es/content.ts"),
    () => import("./en-es/story.ts"),
    () => import("./en-es/notes.ts"),
  ),
  "en-fr": englishCourse(
    {
      meta: enFrMeta as Layer["meta"],
      feedback: enFrFeedback,
      matching: enFrMatching as MatchingSettings,
    },
    () => import("./en-fr/content.ts"),
    () => import("./en-fr/story.ts"),
    () => import("./en-fr/notes.ts"),
  ),
  "en-pl": englishCourse(
    {
      meta: enPlMeta as Layer["meta"],
      feedback: enPlFeedback,
      matching: enPlMatching as MatchingSettings,
    },
    () => import("./en-pl/content.ts"),
    () => import("./en-pl/story.ts"),
    () => import("./en-pl/notes.ts"),
  ),
  "en-ja": englishCourse(
    {
      meta: enJaMeta as Layer["meta"],
      feedback: enJaFeedback,
      matching: enJaMatching as MatchingSettings,
    },
    () => import("./en-ja/content.ts"),
    () => import("./en-ja/story.ts"),
    () => import("./en-ja/notes.ts"),
  ),
  "en-de": englishCourse(
    {
      meta: enDeMeta as Layer["meta"],
      feedback: enDeFeedback,
      matching: enDeMatching as MatchingSettings,
    },
    () => import("./en-de/content.ts"),
    () => import("./en-de/story.ts"),
    () => import("./en-de/notes.ts"),
  ),
  "en-zh": englishCourse(
    {
      meta: enZhMeta as Layer["meta"],
      feedback: enZhFeedback,
      matching: enZhMatching as MatchingSettings,
    },
    () => import("./en-zh/content.ts"),
    () => import("./en-zh/story.ts"),
    () => import("./en-zh/notes.ts"),
  ),
};
