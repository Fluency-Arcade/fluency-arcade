/**
 * The Chinese pack's story mode scenes (#876): the same five as Korean's,
 * every line split into tiles by hand, and each YOU line right at Hard with
 * or without its commas.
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
  it("has Korean's five scenes, with their names and icons, in order", async () => {
    assert.equal(scenes.length, 5);
    assert.deepEqual(await places("zh-en"), await places("ko-en"));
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
