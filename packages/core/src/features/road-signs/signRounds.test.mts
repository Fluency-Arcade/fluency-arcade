/**
 * Unit tests for Road signs' rounds and draw (#1318).
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { sameAnswer } from "../../game/minigames/shared/sameAnswer.ts";
import type { ArcadeBook } from "../../game/types.ts";
import { withoutClarifier } from "../../lib/matching.ts";
import { seededRandom } from "../../lib/random.ts";
import { askableWords, listPacks, loadPack } from "../../packs/index.ts";
import type { LanguagePack, WordItem } from "../../packs/types.ts";
import { sampleSign, signRound, startSignDraw } from "./signRounds.ts";

const packs = await Promise.all(listPacks().map((p) => loadPack(p.id)));
const ko = await loadPack("ko-en");
const ja = await loadPack("ja-en");
const GUEST: ArcadeBook = { book: null, level: 1 };
const wordOf = (pack: LanguagePack, id: string) => {
  const word = askableWords(pack).find((w) => w.id === id);

  assert.ok(word);

  return word;
};

describe("signRound", () => {
  it("shows the word in the language being learned and offers four meanings, one of them its own", () => {
    const word = askableWords(ko)[0];
    const round = signRound(ko, word, seededRandom("1"));

    assert.equal(round.itemId, word.id);
    assert.equal(round.promptKind, "toBase");
    assert.equal(round.prompt.lang, ko.meta.target.code);
    assert.equal(round.answerLang.code, ko.meta.base.code);
    assert.equal(round.options?.length, 4);
    assert.equal(new Set(round.options).size, 4);
    assert.equal(round.reveal.text, word.base[0]);
    assert.ok(round.options.includes(word.base[0]));
  });

  it("carries the word's reading for the sign where the pack has one", () => {
    const word = askableWords(ja).find((w) => w.reading);

    assert.ok(word);
    assert.equal(signRound(ja, word, null).prompt.reading, word.reading);
  });

  it("leaves a word's clarifier off the sign, in every pack", () => {
    for (const pack of packs) {
      const tagged = askableWords(pack).filter(
        (w) => withoutClarifier(w.target) !== w.target,
      );

      for (const word of tagged.slice(0, 5)) {
        const { prompt } = signRound(pack, word, null);

        assert.equal(prompt.text, withoutClarifier(word.target));
        assert.doesNotMatch(prompt.text, /[()（）]/);
      }
    }
  });

  it("never offers a word with the same sign text against it", () => {
    for (const pack of packs) {
      const bySign = Map.groupBy(askableWords(pack), (w) =>
        withoutClarifier(w.target),
      );
      const twins = [...bySign.values()].filter((g) => g.length > 1);

      for (const group of twins.slice(0, 8)) {
        const [word, ...others] = group;
        const { options } = signRound(pack, word, seededRandom("7"));

        for (const other of others) {
          assert.ok(
            !options?.some((o) => o !== word.base[0] && other.base.includes(o)),
            `${pack.meta.id}: ${word.target} offered ${other.base[0]}`,
          );
        }
      }
    }
  });

  it("deals its wrong options and their order by the random it is given", () => {
    const word = wordOf(ko, askableWords(ko)[3].id);

    assert.deepEqual(
      signRound(ko, word, seededRandom("5")),
      signRound(ko, word, seededRandom("5")),
    );
  });
});

describe("sampleSign", () => {
  it("is the pack's first word, the same every time", () => {
    assert.equal(sampleSign(ko).itemId, askableWords(ko)[0].id);
    assert.deepEqual(sampleSign(ko), sampleSign(ko));
  });
});

describe("startSignDraw", () => {
  it("deals one sign a round on EASY and NORMAL, and two on HARD", () => {
    for (const [difficulty, signs] of [
      ["easy", 1],
      ["normal", 1],
      ["hard", 2],
    ] as const) {
      const draw = startSignDraw(ko, difficulty, GUEST, seededRandom("2"));

      for (let i = 0; i < 20; i += 1) {
        assert.equal(draw.next().length, signs);
      }
    }
  });

  it("deals a guest the pack's tier 1 words only, in every pack", () => {
    for (const pack of packs) {
      const draw = startSignDraw(pack, "normal", GUEST, seededRandom("3"));

      for (let i = 0; i < 30; i += 1) {
        const [round] = draw.next();

        assert.equal(round.tier, 1, pack.meta.id);
      }
    }
  });

  it("deals an account its Wordbook words and new ones, none twice until all are dealt", () => {
    const book = askableWords(ko)
      .filter((w) => w.tier === 2)
      .slice(0, 5)
      .map((w) => w.id);
    const draw = startSignDraw(
      ko,
      "normal",
      { book, level: 1 },
      seededRandom("4"),
    );
    const dealt = Array.from({ length: 15 }, () => draw.next()[0].itemId);

    assert.equal(new Set(dealt).size, 15);

    for (const id of book) {
      assert.ok(dealt.includes(id), id);
    }
  });

  it("never pairs two words that share a meaning or a sign on HARD", () => {
    // 눈 (eye) and 눈 (snow), and words alike: the pair must differ however the pool is cut.
    const share = (a: WordItem, b: WordItem) =>
      sameAnswer(ko, a, b) ||
      withoutClarifier(a.target) === withoutClarifier(b.target);
    const words = askableWords(ko);
    const twin = words.find((w) => words.some((o) => o !== w && share(w, o)));

    assert.ok(twin);

    const book = words
      .filter((w) => w === twin || share(w, twin))
      .map((w) => w.id);
    const draw = startSignDraw(
      ko,
      "hard",
      { book, level: 1 },
      seededRandom("6"),
    );

    for (let i = 0; i < 200; i += 1) {
      const [first, second] = draw.next();

      assert.notEqual(first.itemId, second.itemId);
      assert.ok(
        !share(wordOf(ko, first.itemId), wordOf(ko, second.itemId)),
        `${first.prompt.text} with ${second.prompt.text}`,
      );
    }
  });

  it("still deals HARD a pair from a pool of one word, rather than hang", () => {
    const one: LanguagePack = {
      ...ko,
      words: askableWords(ko).slice(0, 1),
    };
    const draw = startSignDraw(one, "hard", GUEST, seededRandom("8"));

    assert.equal(draw.next().length, 2);
  });
});
