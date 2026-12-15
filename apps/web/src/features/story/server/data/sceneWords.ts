import {
  type SceneWord,
  sceneWords,
} from "@fluency-arcade/core/features/story/scenes";
import { loadPack } from "@fluency-arcade/core/packs/index";
import type { Scene } from "@fluency-arcade/core/packs/types";

import { readWordNotes } from "../../../../server/data/notes";

import "server-only";

/** A scene's words (its tagged items in order of first use), each with its pack note. */
export async function loadSceneWords(
  packId: string,
  scene: Scene,
): Promise<SceneWord[]> {
  const [pack, notes] = await Promise.all([
    loadPack(packId),
    readWordNotes(packId),
  ]);

  return sceneWords(
    [...pack.words, ...pack.grammar],
    scene,
    Object.fromEntries(notes),
  );
}
