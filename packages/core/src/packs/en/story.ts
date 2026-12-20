import type { CourseScene } from "../types.ts";
import scenes from "./scenes.json" with { type: "json" };

/**
 * The shared English course's story mode scenes (#594, #402): a module of
 * their own, apart from `course.ts`, so a layer's `story.ts` loads them only
 * when asked and its content chunk never carries them. Cast, not parsed:
 * `pnpm check:packs` validates them.
 */
export const courseScenes = scenes as CourseScene[];
