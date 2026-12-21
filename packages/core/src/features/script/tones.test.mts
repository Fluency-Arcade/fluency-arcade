/**
 * Unit tests for the script lesson's tones (#1045): the syllables the tone
 * drill plays, and its rounds.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadPack, loadScriptTones } from "../../packs/index.ts";
import type { WordItem } from "../../packs/types.ts";
import { toneDrillRounds, toneSyllables } from "./tones.ts";

const tones = await loadScriptTones("zh-en");
const chinese = toneSyllables((await loadPack("zh-en")).words, tones);

const word = (target: string, reading: string, tier: 1 | 2 | 3 = 1) =>
  ({
    id: `${target}.x`,
    kind: "word",
    target,
    reading,
    base: ["x"],
    tier,
  }) satisfies WordItem;

describe("toneSyllables", () => {
  it("takes the tier-1 one-letter words, each with its tone numbered from 1", () => {
    assert.deepEqual(
      toneSyllables(
        [
          word("八", "bā"),
          word("人", "rén"),
          word("我", "wǒ"),
          word("爱", "ài"),
        ],
        tones,
      ),
      [
        { say: "八", reading: "bā", tone: 1 },
        { say: "人", reading: "rén", tone: 2 },
        { say: "我", reading: "wǒ", tone: 3 },
        { say: "爱", reading: "ài", tone: 4 },
      ],
    );
  });

  it("leaves out longer words, other tiers and syllables with no tone mark", () => {
    assert.deepEqual(
      toneSyllables(
        [word("爸爸", "bàba"), word("猫", "māo", 2), word("吗", "ma")],
        tones,
      ),
      [],
    );
  });

  it("finds every tone among the Chinese pack's words", () => {
    const found = new Set(chinese.map((s) => s.tone));

    assert.deepEqual([...found].sort(), [1, 2, 3, 4]);
  });
});

describe("toneDrillRounds", () => {
  const syllables = chinese;
  const seeds = Array.from({ length: 40 }, (_, i) => `seed ${String(i)}`);

  it("asks 8 rounds, each tone twice, never one tone twice running", () => {
    for (const seed of seeds) {
      const asked = toneDrillRounds(syllables, seed).map((s) => s.tone);

      assert.equal(asked.length, 8, seed);

      for (const tone of [1, 2, 3, 4]) {
        assert.equal(asked.filter((t) => t === tone).length, 2, seed);
      }

      asked.forEach((t, i) => assert.notEqual(t, asked[i - 1], seed));
    }
  });

  it("plays each syllable once at most", () => {
    for (const seed of seeds) {
      const said = toneDrillRounds(syllables, seed).map((s) => s.say);

      assert.equal(new Set(said).size, 8, seed);
    }
  });

  it("asks only the tones it has syllables for", () => {
    const two = [
      { say: "八", reading: "bā", tone: 1 },
      { say: "爱", reading: "ài", tone: 4 },
    ];

    for (const seed of seeds) {
      const asked = toneDrillRounds(two, seed);

      assert.equal(asked.length, 8, seed);
      assert.ok(
        asked.every((s) => s.tone === 1 || s.tone === 4),
        seed,
      );
    }
  });

  it("asks nothing without syllables", () => {
    assert.deepEqual(toneDrillRounds([], "x"), []);
  });

  it("deals the same rounds from the same seed", () => {
    assert.deepEqual(
      toneDrillRounds(syllables, "x"),
      toneDrillRounds(syllables, "x"),
    );
  });
});
