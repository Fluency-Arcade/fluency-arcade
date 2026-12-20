/**
 * The Japanese pack's story mode scenes (#875): every one of Korean's, and
 * any of its own, every line split into tiles by hand, and each YOU line
 * right at Hard when typed in kana.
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

const japanese = await loadPack("ja-en");
const scenes = await loadScenes("ja-en");

describe("Japanese scenes", () => {
  it("has every one of Korean's scenes, with their names and icons, in order", async () => {
    const korean = await places("ko-en");
    const ids = new Set(korean.map(({ id }) => id));
    const shared = (await places("ja-en")).filter(({ id }) => ids.has(id));

    assert.deepEqual(shared, korean);
  });

  it("splits every line into tiles, as it has no spaces", () => {
    for (const line of scenes.flatMap((scene) => scene.lines)) {
      assert.ok(line.tiles, line.target);
    }
  });
});

describe("Japanese scenes at Hard", () => {
  const [cafe] = scenes;
  const round = storyRound(japanese, cafe, 0, "hard");

  it("takes a line typed in kana where it is written with kanji", () => {
    assert.equal(round.reveal.text, "コーヒーを一つください。");
    assert.ok(isRightAnswer(japanese, round, "コーヒーをひとつください"));
  });

  it("lists every YOU line with kanji in kana as well", () => {
    const kanji = /\p{Script=Han}/u;

    for (const scene of scenes) {
      for (const line of youLines(scene).filter((l) => kanji.test(l.target))) {
        assert.ok(
          (line.accepted ?? []).some((a) => !kanji.test(a)),
          line.target,
        );
      }
    }
  });
});
