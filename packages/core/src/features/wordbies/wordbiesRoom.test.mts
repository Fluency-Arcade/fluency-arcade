/**
 * Unit tests for the scene's room (#1115): on a narrow scene a Wordbie waits
 * until the last one has walked clear of it, and tags that would meet in
 * pixels take another level. A wide scene changes nothing.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { Round } from "../../game/types.ts";
import {
  initialWordbies,
  spawnDue,
  type WordbiesAction,
  wordbiesReducer,
  type WordbiesState,
} from "./wordbies.ts";
import { wordbiesMode } from "./wordbiesMode.ts";
import { waveOf } from "./wordbiesWaves.ts";

const round = (id: string): Round => ({
  itemId: id,
  promptId: id,
  promptKind: "toTarget",
  tier: 1,
  prompt: { text: id, lang: "en", dir: "ltr" },
  accepted: [`${id}!`],
  reveal: { text: `${id}!`, lang: "ko", dir: "ltr" },
  answerLang: { code: "ko", dir: "ltr", script: "hangul", name: "Korean" },
});

const play = (...actions: WordbiesAction[]): WordbiesState =>
  actions.reduce(
    wordbiesReducer,
    // In the countdown, where GO can start the run.
    wordbiesReducer(initialWordbies(), {
      type: "countdown",
      mode: wordbiesMode("normal"),
    }),
  );

const spawn = (id: string, at: number): WordbiesAction => ({
  type: "spawn",
  round: round(id),
  at,
});

/** A phone's scene: a 300 px walk, a 64 px Wordbie (8 px clear: 0.24 of the walk) and a 142 px tag (0.5). */
const narrow: WordbiesAction = {
  type: "room",
  walk: 300,
  wordbie: 64,
  tag: 142,
};

/** A desktop's scene: a 1,200 px walk, a 128 px Wordbie and a 350 px tag. */
const wide: WordbiesAction = {
  type: "room",
  walk: 1_200,
  wordbie: 128,
  tag: 350,
};

const { walkMs, spawnGapMs } = waveOf(1, "normal", "type");

describe("the scene's room", () => {
  it("holds the next Wordbie back on a narrow scene until the last has walked clear", () => {
    const one = play(narrow, { type: "start", at: 0 }, spawn("night", 0));
    const clear = 0.24 * walkMs;

    assert.equal(spawnDue(one, spawnGapMs), false);
    assert.equal(spawnDue(one, clear - 1), false);
    assert.equal(spawnDue(one, clear), true);
  });

  it("changes nothing on a wide scene", () => {
    const one = play(wide, { type: "start", at: 0 }, spawn("night", 0));

    assert.equal(spawnDue(one, spawnGapMs - 1), false);
    assert.equal(spawnDue(one, spawnGapMs), true);
  });

  it("waits for no room before the scene sends any", () => {
    const one = play({ type: "start", at: 0 }, spawn("night", 0));

    assert.equal(spawnDue(one, spawnGapMs), true);
  });

  it("sends the wave's first Wordbie at once, with none walking", () => {
    assert.equal(spawnDue(play(narrow, { type: "start", at: 0 }), 0), true);
  });

  it("keeps the room for the next run", () => {
    const again = play(
      narrow,
      { type: "countdown", mode: wordbiesMode("normal") },
      { type: "start", at: 0 },
      spawn("night", 0),
    );

    assert.equal(spawnDue(again, spawnGapMs), false);
  });

  it("ignores a scene with no walk to give", () => {
    const one = play(
      narrow,
      { type: "room", walk: 0, wordbie: 64, tag: 142 },
      { type: "start", at: 0 },
      spawn("night", 0),
    );

    assert.equal(spawnDue(one, spawnGapMs), false);
  });

  it("ignores a scene whose size didn't measure (#1115 review)", () => {
    for (const size of [
      { walk: Number.NaN, wordbie: 64, tag: 142 },
      { walk: 300, wordbie: Number.NaN, tag: 142 },
      { walk: 300, wordbie: 64, tag: Number.POSITIVE_INFINITY },
    ]) {
      const one = play(
        { type: "room", ...size },
        { type: "start", at: 0 },
        spawn("night", 0),
      );

      assert.deepEqual(one.room, initialWordbies().room);
      assert.equal(spawnDue(one, spawnGapMs), true);
    }
  });

  it("puts a tag a level up when it would meet a neighbour's in pixels", () => {
    // 0.4 of the walk apart: clear of `tagNear`, but not of a 142 px tag on a 300 px walk.
    const at = 0.4 * walkMs;

    assert.deepEqual(
      play(
        { type: "start", at: 0 },
        spawn("night", 0),
        spawn("moon", at),
      ).walking.map((w) => w.tagLevel),
      [0, 0],
    );
    assert.deepEqual(
      play(
        narrow,
        { type: "start", at: 0 },
        spawn("night", 0),
        spawn("moon", at),
      ).walking.map((w) => w.tagLevel),
      [0, 1],
    );
  });

  it("keeps tags on the lowest level apart on a wide scene", () => {
    const at = 0.4 * walkMs;

    assert.deepEqual(
      play(
        wide,
        { type: "start", at: 0 },
        spawn("night", 0),
        spawn("moon", at),
      ).walking.map((w) => w.tagLevel),
      [0, 0],
    );
  });
});
