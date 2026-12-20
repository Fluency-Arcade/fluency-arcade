/**
 * The French pack's story mode scenes (#873): every one of Korean's, and any
 * of its own.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { youLines } from "../../features/story/scenes.ts";
import { storyRound } from "../../features/story/storyRounds.ts";
import { loadPack, loadScenes } from "../index.ts";

const places = async (packId: string) =>
  (await loadScenes(packId)).map(({ id, name, icon }) => ({ id, name, icon }));

describe("French scenes", () => {
  it("has every one of Korean's scenes, with their names and icons, in order", async () => {
    const korean = await places("ko-en");
    const ids = new Set(korean.map(({ id }) => id));
    const shared = (await places("fr-en")).filter(({ id }) => ids.has(id));

    assert.deepEqual(shared, korean);
  });
});

describe("French scenes at Medium", async () => {
  const french = await loadPack("fr-en");
  const scenes = await loadScenes("fr-en");

  it("starts every option as the gapped word starts, so the case gives nothing away", () => {
    for (const scene of scenes) {
      for (const index of youLines(scene).keys()) {
        for (let play = 0; play < 20; play += 1) {
          const { options = [] } = storyRound(french, scene, index, "medium");
          const lower = options.filter((o) => o[0] === o[0].toLowerCase());

          assert.ok(lower.length === 0 || lower.length === options.length);
        }
      }
    }
  });
});
