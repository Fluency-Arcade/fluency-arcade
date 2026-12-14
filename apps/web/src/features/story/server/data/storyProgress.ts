import { youLines } from "@fluency-arcade/core/features/story/scenes";
import { clearedDifficulty } from "@fluency-arcade/core/features/story/storyRecord";
import type { StoryDifficulty } from "@fluency-arcade/core/features/story/storyRounds";
import type { Scene } from "@fluency-arcade/core/packs/types";
import { and, eq } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";

import { getDb } from "../../../../server/db";
import { duel } from "../../../../server/schema";

import "server-only";

/** The tag on an account's cached story progress; a story game recorded updates it. */
export const STORY_TAG = "story";

/** The scenes an account has cleared, each with the hardest difficulty it was won at; a scene not cleared yet is missing. */
export type StoryProgress = Partial<Record<string, StoryDifficulty>>;

/**
 * Which of the pack's scenes the account has cleared (#594), from its story
 * games' rows: one that got through every YOU line. Cached in this
 * browser's router; a story game recorded updates `STORY_TAG`.
 */
export async function loadStoryProgress(
  userId: string,
  packId: string,
  scenes: readonly Scene[],
): Promise<StoryProgress> {
  "use cache: private";
  cacheLife("minutes");
  cacheTag(STORY_TAG);

  const rows = await getDb()
    .select({
      sceneId: duel.sceneId,
      minigameId: duel.minigameId,
      stageReached: duel.stageReached,
    })
    .from(duel)
    .where(
      and(
        eq(duel.userId, userId),
        eq(duel.packId, packId),
        eq(duel.mode, "story"),
      ),
    );
  const bySceneId = Map.groupBy(rows, (r) => r.sceneId);

  return Object.fromEntries(
    scenes.flatMap((scene) => {
      const cleared = clearedDifficulty(
        bySceneId.get(scene.id) ?? [],
        youLines(scene).length,
      );

      return cleared ? [[scene.id, cleared]] : [];
    }),
  );
}
