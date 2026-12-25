/**
 * Unit tests for the script lesson's tones (#1045): the syllables the tone
 * drill plays, and its rounds.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadPack, loadScriptTones } from "../../packs/index.ts";
import { scriptTonesSchema } from "../../packs/schema.ts";
import type { WordItem } from "../../packs/types.ts";
import { toneDrillRounds, toneProblems, toneSyllables } from "./tones.ts";

const { words } = await loadPack("zh-en");
const lesson = await loadScriptTones("zh-en");
const chinese = toneSyllables(words, lesson);
const drilling = (...drill: string[]) => ({ ...lesson, drill });

const word = (target: string, reading: string, tier: 1 | 2 | 3 = 1) =>
  ({
    id: `${target}.x`,
    kind: "word",
    wordType: "noun",
    target,
    reading,
    base: ["x"],
    tier,
  }) satisfies WordItem;

describe("toneSyllables", () => {
  it("takes the drill's letters among the tier-1 words, each with its tone numbered from 1", () => {
    assert.deepEqual(
      toneSyllables(
        [
          word("八", "bā"),
          word("人", "rén"),
          word("我", "wǒ"),
          word("爱", "ài"),
          // Read wéi or wèi by a voice given it alone: not in the drill.
          word("为", "wèi"),
        ],
        drilling("八", "人", "我", "爱"),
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
        drilling("爸爸", "猫", "吗"),
      ),
      [],
    );
  });

  it("leaves out retired words, which are never asked", () => {
    assert.deepEqual(
      toneSyllables(
        [{ ...word("八", "bā"), retired: true }, word("人", "rén")],
        drilling("八", "人"),
      ),
      [{ say: "人", reading: "rén", tone: 2 }],
    );
  });

  it("finds every tone among the Chinese pack's words", () => {
    const found = new Set(chinese.map((s) => s.tone));

    assert.deepEqual([...found].sort(), [1, 2, 3, 4]);
  });
});

describe("scriptTonesSchema", () => {
  it("takes up to four tones, the colours and rows the lesson draws, and no more", () => {
    const fifth = { ...lesson.tones[0], marks: "x" };

    assert.equal(scriptTonesSchema.safeParse(lesson).success, true);
    assert.equal(
      scriptTonesSchema.safeParse({
        ...lesson,
        tones: [...lesson.tones, fifth],
      }).success,
      false,
    );
  });
});

describe("toneProblems", () => {
  it("finds none in the Chinese pack's tones", () => {
    assert.deepEqual(toneProblems(words, lesson), []);
  });

  it("names a drill letter that isn't a tier-1 one-letter word with a tone mark, or is listed twice", () => {
    assert.deepEqual(
      toneProblems(
        [word("八", "bā"), word("猫", "māo", 2), word("吗", "ma")],
        drilling("八", "八", "猫", "吗", "龙"),
      ),
      [
        'tones.json drill "八": listed twice',
        'tones.json drill "猫": not a tier-1 word of one letter with a tone mark',
        'tones.json drill "吗": not a tier-1 word of one letter with a tone mark',
        'tones.json drill "龙": not a tier-1 word of one letter with a tone mark',
        "tones.json drill: no syllable of tone 2",
        "tones.json drill: no syllable of tone 3",
        "tones.json drill: no syllable of tone 4",
      ],
    );
  });
});

describe("toneProblems' one reading", () => {
  const four = [
    word("八", "bā"),
    word("人", "rén"),
    word("我", "wǒ"),
    word("爱", "ài"),
  ];

  it("names a drill letter whose words carry more than one tone, in any tier", () => {
    assert.deepEqual(
      toneProblems(
        [...four, word("长", "cháng"), word("长", "zhǎng", 2)],
        drilling("八", "人", "我", "爱", "长"),
      ),
      ['tones.json drill "长": read in more than one tone'],
    );
  });

  it("names a drill letter whose word is retired", () => {
    assert.deepEqual(
      toneProblems(
        [...four, { ...word("七", "qī"), retired: true }],
        drilling("八", "人", "我", "爱", "七"),
      ),
      ['tones.json drill "七": retired'],
    );
  });
});

describe("toneProblems' drill coverage", () => {
  it("names a tone the drill has no syllable for", () => {
    const four = [
      word("八", "bā"),
      word("人", "rén"),
      word("我", "wǒ"),
      word("爱", "ài"),
    ];

    assert.deepEqual(toneProblems(four, drilling("八", "人", "我", "爱")), []);
    assert.deepEqual(toneProblems(four, drilling("八", "人", "我")), [
      "tones.json drill: no syllable of tone 4",
    ]);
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
