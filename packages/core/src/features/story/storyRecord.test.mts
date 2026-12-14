/**
 * Unit tests for how a story game is kept (#594): its duel record, the lines
 * it got through, the cleared rule and the server's check, run against the
 * Korean pack's At the café.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { duelReducer, type DuelState, initialDuel } from "../../game/duel.ts";
import type { Side } from "../../game/types.ts";
import { loadPack, loadScenes } from "../../packs/index.ts";
import {
  clearedDifficulty,
  isStoryRun,
  linesThrough,
  storyRecordOf,
} from "./storyRecord.ts";
import { startStoryDraw, type StoryDifficulty } from "./storyRounds.ts";

const pack = await loadPack("ko-en");
const [cafe] = await loadScenes("ko-en");

/** A story game of the café at this difficulty, its lines lost by these sides in order. */
function play(difficulty: StoryDifficulty, losers: Side[]): DuelState {
  const draw = startStoryDraw(pack, cafe, difficulty);
  let state = initialDuel(draw.next(), {
    minigame: "word-strike",
    storyLines: 4,
  });

  state = duelReducer(state, { type: "countdown" });
  state = duelReducer(state, { type: "start", round: state.round, at: 0 });

  for (const [i, loser] of losers.entries()) {
    state = duelReducer(state, {
      type: "resolve",
      loser,
      reason: loser === "rival" ? "correct" : "wrong",
      given: "x",
      at: 100 * (i + 1),
    });

    if (!state.outcome?.gameOver) {
      state = duelReducer(state, {
        type: "next",
        round: draw.next(),
        at: 100 * (i + 1) + 50,
      });
    }
  }

  return state;
}

const record = (difficulty: StoryDifficulty, state: DuelState) =>
  storyRecordOf(
    "id",
    { packId: "ko-en", sceneId: cafe.id, difficulty },
    state,
    1000,
  );

describe("linesThrough", () => {
  it("counts every line played while a heart is left", () => {
    assert.equal(linesThrough(play("easy", ["rival", "you", "rival"])), 3);
    assert.equal(
      linesThrough(play("easy", ["rival", "you", "rival", "rival"])),
      4,
    );
  });

  it("leaves out the line the last heart broke on", () => {
    assert.equal(linesThrough(play("easy", ["you", "rival", "you", "you"])), 3);
  });
});

describe("storyRecordOf", () => {
  it("keeps a story duel of its difficulty and scene", () => {
    const r = record("medium", play("medium", ["rival", "rival"]));

    assert.equal(r.mode, "story");
    assert.equal(r.minigameId, "story-medium");
    assert.equal(r.sceneId, "scene.cafe");
    assert.equal(r.direction, null);
    assert.equal(r.stageReached, 2);
  });

  it("counts an Easy or Hard line against every item it uses, staged by its YOU line", () => {
    const r = record("hard", play("hard", ["rival", "you"]));

    assert.deepEqual(
      r.rounds.map((x) => [x.itemId, x.promptId, x.promptKind, x.stage]),
      [
        ["커피.coffee", "scene.cafe.2", "toTarget", 1],
        ["주다.give", "scene.cafe.2", "toTarget", 1],
        ["시원하다.cool", "scene.cafe.4", "toTarget", 2],
        ["커피.coffee", "scene.cafe.4", "toTarget", 2],
        ["주다.give", "scene.cafe.4", "toTarget", 2],
      ],
    );
    assert.deepEqual(
      r.rounds.map((x) => x.outcome),
      ["correct", "correct", "wrong", "wrong", "wrong"],
    );
  });

  it("counts a Medium line against its gapped item only", () => {
    assert.equal(record("medium", play("medium", ["rival"])).rounds.length, 1);
  });
});

describe("isStoryRun", () => {
  const cleared = record(
    "easy",
    play("easy", ["rival", "you", "rival", "you"]),
  );

  it("takes a game the scene could have dealt", () => {
    assert.ok(isStoryRun(cleared, cafe, 3));
    assert.ok(
      isStoryRun(record("hard", play("hard", ["you", "you", "you"])), cafe, 3),
    );
  });

  it("refuses a line the scene doesn't have or an item its line doesn't use", () => {
    const [first, ...rest] = cleared.rounds;

    for (const bad of [
      { ...first, promptId: "scene.cafe.1" },
      { ...first, promptId: "scene.cafe.9" },
      { ...first, itemId: "메뉴.menu" },
      { ...first, promptKind: "toTarget" as const },
      { ...first, stage: 2 },
    ]) {
      assert.ok(!isStoryRun({ ...cleared, rounds: [bad, ...rest] }, cafe, 3));
    }
  });

  it("refuses lines reached that its misses can't give", () => {
    assert.ok(!isStoryRun({ ...cleared, stageReached: 3 }, cafe, 3));
    const lost = record("easy", play("easy", ["you", "you", "you"]));

    assert.ok(!isStoryRun({ ...lost, stageReached: 4 }, cafe, 3));
  });
});

describe("clearedDifficulty", () => {
  const row = (minigameId: string, stageReached: number) => ({
    minigameId,
    stageReached,
  });

  it("is the hardest difficulty a game got through every YOU line at", () => {
    assert.equal(
      clearedDifficulty(
        [row("story-hard", 3), row("story-easy", 4), row("story-medium", 4)],
        4,
      ),
      "medium",
    );
  });

  it("is null when no game got through the last line", () => {
    assert.equal(clearedDifficulty([row("story-hard", 3)], 4), null);
    assert.equal(clearedDifficulty([], 4), null);
  });
});
