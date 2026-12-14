import { sceneWordIds } from "@fluency-arcade/core/features/story/scenes";
import { loadPack } from "@fluency-arcade/core/packs/index";
import type { Scene } from "@fluency-arcade/core/packs/types";

import { readWordNotes } from "../../../../server/data/notes";

import "server-only";

/** One of a scene's words as WORDS shows it. */
export type SceneWord = {
  id: string;
  target: string;
  base: string;
  /** The pack's note on the word, if it has one. */
  note: string | null;
};

/** A scene's words (its tagged items in order of first use), each with its pack note. */
export async function loadSceneWords(
  packId: string,
  scene: Scene,
): Promise<SceneWord[]> {
  const [pack, notes] = await Promise.all([
    loadPack(packId),
    readWordNotes(packId),
  ]);
  const items = new Map(
    [...pack.words, ...pack.grammar].map((item) => [item.id, item]),
  );

  return sceneWordIds(scene).flatMap((id) => {
    const item = items.get(id);

    return item
      ? [
          {
            id,
            target: item.target,
            base: typeof item.base === "string" ? item.base : item.base[0],
            note: notes.get(id) ?? null,
          },
        ]
      : [];
  });
}
