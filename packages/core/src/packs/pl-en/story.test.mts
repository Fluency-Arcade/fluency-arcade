/**
 * The Polish pack's story mode scenes (#874): the same five as Korean's.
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

describe("Polish scenes", () => {
  it("has Korean's five scenes, with their names and icons, in order", async () => {
    assert.equal((await places("pl-en")).length, 5);
    assert.deepEqual(await places("pl-en"), await places("ko-en"));
  });
});

describe("Polish scenes at Medium", async () => {
  const polish = await loadPack("pl-en");
  const scenes = await loadScenes("pl-en");

  it("starts every option as the gapped word starts, so the case gives nothing away", () => {
    for (const scene of scenes) {
      for (const index of youLines(scene).keys()) {
        for (let play = 0; play < 20; play += 1) {
          const { options = [] } = storyRound(polish, scene, index, "medium");
          const lower = options.filter((o) => o[0] === o[0].toLowerCase());

          assert.ok(lower.length === 0 || lower.length === options.length);
        }
      }
    }
  });
});
