/**
 * Unit tests for Avalanche run's gap: how far ahead of the snow wave Stik
 * is, from the words typed against the pace, and how often it caught him.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { avalancheAt, avalanchePace, sledPose } from "./avalanche.ts";

/** A run that started at 1000 ms with these words finished. */
const run = (done: { right: boolean; endedAt: number }[] = []) => ({
  startedAt: 1000,
  done: done.map((d) => ({ ...d, typed: "", startedAt: d.endedAt })),
});

describe("avalancheAt", () => {
  it("starts with Stik a full lead ahead", () => {
    assert.deepEqual(avalancheAt(run(), 30, 1000), {
      lead: 1,
      caught: 0,
      caughtAt: null,
      checkpoint: 0,
    });
  });

  it("closes the gap at the pace while nothing is typed", () => {
    // 30 WPM is a word every 2 s: after 6 s the wave is 3 of 6 words closer.
    assert.equal(avalancheAt(run(), 30, 7000).lead, 0.5);
  });

  it("pulls Stik a word ahead for each word typed right, not for a wrong one", () => {
    // At 7 s the wave has gained 3 words; two right words win back 2.
    const done = [
      { right: true, endedAt: 5000 },
      { right: false, endedAt: 6000 },
      { right: true, endedAt: 6500 },
    ];

    assert.equal(avalancheAt(run(done), 30, 7000).lead, 5 / 6);
  });

  it("never lets Stik get further ahead than his full lead", () => {
    const done = [
      { right: true, endedAt: 1500 },
      { right: true, endedAt: 2000 },
      { right: true, endedAt: 2500 },
    ];

    // Each word lands while he is under half a word short of full: back to 1.
    assert.equal(avalancheAt(run(done), 30, 2500).lead, 1);
  });

  it("counts a catch when the wave reaches Stik, and bumps him ahead again", () => {
    // 6 words at 30 WPM is 12 s: caught at 13 000 ms, then 3 words ahead,
    // and 2 s later one of them is gone.
    assert.deepEqual(avalancheAt(run(), 30, 15_000), {
      lead: 2 / 6,
      caught: 1,
      caughtAt: 13_000,
      checkpoint: 0,
    });
  });

  it("catches him again if he still doesn't type", () => {
    // Caught at 13 s, bumped 3 words (6 s) ahead, caught again at 19 s.
    const chase = avalancheAt(run(), 30, 19_500);

    assert.equal(chase.caught, 2);
    assert.equal(chase.caughtAt, 19_000);
  });

  it("never catches him at a pace of 0", () => {
    assert.equal(avalancheAt(run(), 0, 61_000).caught, 0);
  });

  it("passes a checkpoint at 0:40 and at 0:20 on the clock", () => {
    const at = (ms: number) => avalancheAt(run(), 0, 1000 + ms).checkpoint;

    assert.deepEqual(
      [at(19_999), at(20_000), at(39_999), at(40_000)],
      [0, 1, 1, 2],
    );
  });

  it("speeds the wave up a fifth of the pace at each checkpoint", () => {
    // Bumped to 3 words 18 s after GO (see above), it is 2 words behind at
    // the checkpoint; then it gains 0.6 a second, not 0.5.
    const words = (ms: number) =>
      Math.round(avalancheAt(run(), 30, 1000 + ms).lead * 6 * 10) / 10;

    assert.deepEqual([words(20_000), words(21_000)], [2, 1.4]);
    // Past 0:20 on the clock, 0.7 a second.
    assert.equal(Math.round((words(45_000) - words(46_000)) * 10) / 10, 0.7);
  });
});

describe("avalanchePace", () => {
  it("is the account's best WPM for the pack", () => {
    assert.equal(avalanchePace(42, "easy"), 42);
  });

  it("is a set pace by difficulty for a guest or a first run", () => {
    assert.deepEqual(
      [
        avalanchePace(null, "easy"),
        avalanchePace(null, "normal"),
        avalanchePace(0, "hard"),
      ],
      [15, 25, 35],
    );
  });
});

describe("sledPose", () => {
  const sled = (
    done: { right: boolean; endedAt: number }[],
    typed = "",
    caughtAt: number | null = null,
  ) => ({
    race: {
      ...run(done),
      words: [
        { text: "sol", piece: 0 },
        { text: "reloj", piece: 1 },
      ],
      typed,
      composing: "",
    },
    caughtAt,
  });

  it("rides while nothing has happened", () => {
    const { race, caughtAt } = sled([]);

    assert.equal(sledPose(race, caughtAt, 2000), "ride");
  });

  it("throws his arms up just after a word typed right, then rides on", () => {
    const { race, caughtAt } = sled([{ right: true, endedAt: 2000 }]);

    assert.equal(sledPose(race, caughtAt, 2300), "cheer");
    assert.equal(sledPose(race, caughtAt, 2600), "ride");
  });

  it("stumbles while the word being typed has a wrong letter", () => {
    const { race, caughtAt } = sled([{ right: true, endedAt: 2000 }], "rex");

    assert.equal(sledPose(race, caughtAt, 2100), "stumble");
  });

  it("stumbles just after a wrong word too", () => {
    const { race, caughtAt } = sled([{ right: false, endedAt: 2000 }]);

    assert.equal(sledPose(race, caughtAt, 2300), "stumble");
  });

  it("tumbles when caught, then rides on dusted with snow", () => {
    const { race, caughtAt } = sled([], "", 5000);

    assert.equal(sledPose(race, caughtAt, 5100), "tumble");
    assert.equal(sledPose(race, caughtAt, 6000), "dusted");
    assert.equal(sledPose(race, caughtAt, 7000), "ride");
  });
});
