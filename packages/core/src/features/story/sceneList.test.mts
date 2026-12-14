/**
 * Unit tests for story mode's scene list (#594): each scene's chip, and the
 * next scene a cleared game offers.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { nextScene, sceneStates } from "./sceneList.ts";

const scenes = ["cafe", "train", "market", "bus"].map((id) => ({ id }));

describe("sceneStates", () => {
  it("marks the cleared scenes, the first one not cleared, then the rest", () => {
    assert.deepEqual(sceneStates(scenes, { cafe: "easy", market: "hard" }), [
      "cleared",
      "next",
      "cleared",
      "later",
    ]);
  });

  it("locks every scene after the first for a guest", () => {
    assert.deepEqual(sceneStates(scenes, null), [
      "next",
      "locked",
      "locked",
      "locked",
    ]);
  });

  it("has no next scene once every one is cleared", () => {
    assert.deepEqual(
      sceneStates(scenes.slice(0, 2), { cafe: "easy", train: "medium" }),
      ["cleared", "cleared"],
    );
  });
});

describe("nextScene", () => {
  it("is the first scene after this one not cleared yet", () => {
    assert.equal(nextScene(scenes, { train: "easy" }, "cafe")?.id, "market");
  });

  it("goes round to the scenes before this one", () => {
    assert.equal(nextScene(scenes, { bus: "easy" }, "market")?.id, "cafe");
  });

  it("is none when every other scene is cleared, or for a guest", () => {
    assert.equal(
      nextScene(scenes, { train: "easy", market: "easy", bus: "easy" }, "cafe"),
      undefined,
    );
    assert.equal(nextScene(scenes, null, "cafe"), undefined);
  });
});
