import type { StoryProgress } from "@fluency-arcade/core/features/story/storyRead";
import { loadScenes } from "@fluency-arcade/core/packs/index";
import type { Scene } from "@fluency-arcade/core/packs/types";
import { notFound, redirect } from "next/navigation";

import { getCurrentUser } from "../../../../server/data/user";
import { shownPackId } from "../../../language/packCookie";
import { readChosenPack } from "../../../language/server/chosenPack";
import { loadStoryProgress } from "./storyProgress";

import "server-only";

/** Story mode as the chosen pack and the account have it (#594). */
export type StoryData = {
  packId: string;
  /** The pack's scenes, in order; none for a pack without story mode. */
  scenes: Scene[];
  /** The scenes the account has cleared; null for a guest, who keeps none (ADR 0008). */
  progress: StoryProgress | null;
};

/** The chosen pack's scenes and the account's cleared ones, read in parallel. */
export async function loadStory(): Promise<StoryData> {
  const [chosen, user] = await Promise.all([
    readChosenPack(),
    getCurrentUser(),
  ]);
  const packId = shownPackId(chosen);
  const scenes = await loadScenes(packId);
  const progress = user
    ? await loadStoryProgress(user.id, packId, scenes)
    : null;

  return { packId, scenes, progress };
}

/**
 * Story mode for a page of one scene: a 404 for a pack without story mode
 * or a scene it doesn't have, and back to the scene list for a guest on any
 * scene but the first, which only accounts play (ADR 0008).
 */
export async function loadScene(
  sceneId: string,
): Promise<StoryData & { scene: Scene; number: number }> {
  const story = await loadStory();
  const index = story.scenes.findIndex((s) => s.id === sceneId);
  const scene = story.scenes.at(index);

  if (index < 0 || !scene) {
    notFound();
  }

  if (story.progress === null && index > 0) {
    redirect("/story");
  }

  return { ...story, scene, number: index + 1 };
}
