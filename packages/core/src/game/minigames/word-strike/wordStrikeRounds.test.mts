/**
 * Unit tests for Word Strike's accepted answers and shown words with readings,
 * on made-up words under the Japanese pack's settings, plus the Chinese pack
 * for pinyin.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { withoutClarifier } from "../../../lib/matching.ts";
import { askableWords, loadPack } from "../../../packs/index.ts";
import type { LanguagePack, WordItem } from "../../../packs/types.ts";
import {
  acceptedBases,
  acceptedTargets,
  buildRound,
  wordStrikeRules,
} from "./wordStrikeRounds.ts";

const ja = await loadPack("ja-en");
const zh = await loadPack("zh-en");
const es = await loadPack("es-en");
const fr = await loadPack("fr-en");

const word = (
  id: string,
  target: string,
  base: string[],
  reading?: string,
): WordItem => ({ kind: "word", id, tier: 1, target, base, reading });

const cat = word("cat", "猫", ["cat"], "ねこ");
const bridge = word("bridge", "橋", ["bridge"], "はし");
const chopsticks = word("chopsticks", "箸", ["chopsticks"], "はし");
const kanaOnly = word("this", "これ", ["this"]);
const pack: LanguagePack = {
  ...ja,
  words: [cat, bridge, chopsticks, kanaOnly],
};

describe("readings in accepted answers", () => {
  it("accepts the written form or its reading for the target word", () => {
    assert.deepEqual(acceptedTargets(pack, "cat"), ["猫", "ねこ"]);
  });

  it("adds nothing for a word written only in kana", () => {
    assert.deepEqual(acceptedTargets(pack, "this"), ["これ"]);
  });

  it("leaves out a reading not written in the target script, such as pinyin", () => {
    assert.deepEqual(acceptedTargets(zh, "cat"), ["猫"]);
  });

  it("never joins words that only share a reading", () => {
    assert.deepEqual(acceptedBases(pack, bridge), ["bridge"]);
    assert.deepEqual(acceptedBases(pack, chopsticks), ["chopsticks"]);
  });
});

describe("synonyms of a clarified meaning", () => {
  it("accepts either word for a clarified prompt", () => {
    for (const [packed, prompt, targets] of [
      [es, "rock (stone)", ["la piedra", "la roca"]],
      [fr, "close (near)", ["près", "proche"]],
    ] as const) {
      const accepted = acceptedTargets(packed, prompt);

      for (const target of targets) {
        assert.ok(accepted.includes(target), `${prompt}: ${target}`);
      }
    }
  });
});

describe("readings on shown words", () => {
  const opts = { difficulty: "easy", direction: "toBase" } as const;

  it("puts the reading on a target-language prompt", () => {
    const round = buildRound(pack, opts, cat);

    assert.equal(round.prompt.text, "猫");
    assert.equal(round.prompt.reading, "ねこ");
    assert.equal(round.reveal.reading, undefined);
  });

  it("puts the reading on a target-language reveal", () => {
    const round = buildRound(pack, { ...opts, direction: "toTarget" }, cat);

    assert.equal(round.reveal.text, "猫");
    assert.equal(round.reveal.reading, "ねこ");
    assert.equal(round.prompt.reading, undefined);
  });

  it("has no reading for a word written only in kana", () => {
    assert.equal(buildRound(pack, opts, kanaOnly).prompt.reading, undefined);
  });
});

describe("Word Strike's rules", () => {
  const opts = { direction: "toTarget", difficulty: "easy" } as const;

  it("shows the pack's first askable word as the sample round", () => {
    assert.equal(wordStrikeRules.id, "word-strike");
    assert.deepEqual(
      wordStrikeRules.sampleRound(pack, opts),
      buildRound(pack, opts, cat),
    );
  });

  it("deals every prompt of the difficulty once before any comes back", () => {
    const draw = wordStrikeRules.startDraw(pack, opts);
    const dealt = pack.words.map(() => draw.next().promptId);

    assert.deepEqual(dealt.toSorted(), pack.words.map((w) => w.id).toSorted());
  });

  it("deals from the word mix when it has one (Wordbies, #785)", () => {
    const book = askableWords(es)
      .filter((w) => w.tier === 1)
      .slice(0, 40)
      .map((w) => w.id);
    const draw = wordStrikeRules.startDraw(es, {
      ...opts,
      mix: { book, wordsFrom: 100, capBookTier: true },
    });
    const dealt = new Set(book.map(() => draw.next().itemId));

    assert.ok([...dealt].every((id) => book.includes(id)));
  });
});

describe("HOW TO PLAY's typed answer (#1241)", () => {
  const lose = word("lose", "지다", ["to lose (a game)"]);
  const sample = (direction: "toTarget" | "toBase") =>
    wordStrikeRules.sampleRound(
      { ...ja, words: [lose] },
      { direction, difficulty: "normal" },
    );

  it("types a meaning without its bracket", () => {
    assert.equal(withoutClarifier(sample("toBase").reveal.text), "to lose");
  });

  it("keeps the bracket on the prompt, where it says which meaning is asked", () => {
    assert.equal(sample("toTarget").prompt.text, "to lose (a game)");
  });

  it("leaves an answer without a bracket as it is", () => {
    assert.equal(withoutClarifier(sample("toTarget").reveal.text), "지다");
  });
});
