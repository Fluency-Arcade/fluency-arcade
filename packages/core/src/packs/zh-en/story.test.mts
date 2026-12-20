/**
 * The Chinese pack's story mode scenes (#876): every one of Korean's, and
 * any of its own, every line split into tiles by hand, and each YOU line
 * right at Hard with or without its commas.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { youLines } from "../../features/story/scenes.ts";
import { storyRound } from "../../features/story/storyRounds.ts";
import { isRightAnswer } from "../../game/answer.ts";
import { loadPack, loadScenes } from "../index.ts";

const places = async (packId: string) =>
  (await loadScenes(packId)).map(({ id, name, icon }) => ({ id, name, icon }));

const chinese = await loadPack("zh-en");
const scenes = await loadScenes("zh-en");

describe("Chinese scenes", () => {
  it("has every one of Korean's scenes, with their names and icons, in order", async () => {
    const korean = await places("ko-en");
    const ids = new Set(korean.map(({ id }) => id));
    const shared = (await places("zh-en")).filter(({ id }) => ids.has(id));

    assert.deepEqual(shared, korean);
  });

  it("splits every line into tiles, as it has no spaces", () => {
    for (const line of scenes.flatMap((scene) => scene.lines)) {
      assert.ok(line.tiles, line.target);
    }
  });
});

describe("Chinese scenes at Hard", () => {
  it("takes every YOU line typed without its commas", () => {
    for (const scene of scenes) {
      for (const [n, line] of youLines(scene).entries()) {
        const round = storyRound(chinese, scene, n, "hard");

        assert.ok(
          isRightAnswer(chinese, round, line.target.replaceAll("，", "")),
          line.target,
        );
      }
    }
  });
});
