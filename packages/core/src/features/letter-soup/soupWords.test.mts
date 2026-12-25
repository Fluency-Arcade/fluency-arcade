/**
 * Unit tests for which words Letter soup can hide (#1290): the bare form,
 * one run of letters, and the shortest word a pack's letters allow.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { askableWords, listPacks, loadPack } from "../../packs/index.ts";
import type { LanguagePack, WordItem } from "../../packs/types.ts";
import {
  bareWord,
  hideableWords,
  potWords,
  shortestWord,
} from "./soupWords.ts";

const es = await loadPack("es-en");
const fr = await loadPack("fr-en");
const ko = await loadPack("ko-en");
const de = await loadPack("de-en");

const sample = askableWords(es)[0];

/** A word of the Spanish pack's shape with this target form. */
const word = (target: string, tier: 1 | 2 | 3 = 1): WordItem => ({
  ...sample,
  id: `word.test-${target}`,
  target,
  tier,
});

/** The Spanish pack with only these words. */
const packOf = (...targets: string[]): LanguagePack => ({
  ...es,
  words: targets.map((t) => word(t)),
});

const bares = (pack: LanguagePack) =>
  hideableWords(pack).map((w) => w.letters.join(""));

describe("bareWord", () => {
  it("drops a leading article the pack's matching settings ignore", () => {
    assert.equal(bareWord(es, "el agua"), "agua");
    assert.equal(bareWord(fr, "la maison"), "maison");
  });

  it("drops an elided article", () => {
    assert.equal(bareWord(fr, "l'été"), "été");
  });

  it("drops the clarifier", () => {
    assert.equal(bareWord(es, "el banco (dinero)"), "banco");
  });

  it("shows lower case, with accents kept on their letters", () => {
    assert.equal(bareWord(de, "die Straße"), "straße");
    assert.equal(bareWord(de, "das Mädchen"), "mädchen");
  });

  it("keeps a word that is only the article", () => {
    assert.equal(bareWord(es, "la"), "la");
  });
});

describe("hideableWords", () => {
  it("takes one run of letters: no space, hyphen or apostrophe", () => {
    const pack = packOf(
      "el gato",
      "buenos días",
      "arco-iris",
      "o'clock",
      "casa",
    );

    assert.deepEqual(bares(pack), ["gato", "casa"]);
  });

  it("splits a word into letters as a player sees them", () => {
    const friend = hideableWords(ko).find((w) => w.item.target === "친구");

    assert.deepEqual(friend?.letters, ["친", "구"]);
  });

  it("leaves out a retired word", () => {
    const pack = { ...es, words: [{ ...word("casa"), retired: true }] };

    assert.deepEqual(bares(pack), []);
  });
});

describe("shortestWord", () => {
  it("is 3 letters in a pack whose hideable words use fewer than 50 letters", () => {
    assert.equal(shortestWord(es), 3);
  });

  it("is 2 letters in a pack that uses 50 or more", () => {
    assert.equal(shortestWord(ko), 2);
  });

  it("counts the pack's letters, 49 and 50 apart", () => {
    // 49 different letters, then one more: each word is five new letters.
    const letters = Array.from({ length: 50 }, (_, i) =>
      String.fromCodePoint(0x4e00 + i),
    );
    const words = (n: number) =>
      Array.from({ length: n / 5 }, (_, i) =>
        letters.slice(i * 5, i * 5 + 5).join(""),
      );

    assert.equal(
      shortestWord(packOf(...words(45), letters.slice(45, 49).join(""))),
      3,
    );
    assert.equal(shortestWord(packOf(...words(50))), 2);
  });
});

describe("potWords", () => {
  it("takes the words that fit the pot: the pack's shortest up to its side", () => {
    const pack = packOf("al", "sol", "gatos", "planta", "el camino");
    const fit = (side: number) =>
      potWords(pack, pack.words, side).map((w) => w.letters.join(""));

    assert.deepEqual(fit(5), ["sol", "gatos"]);
    assert.deepEqual(fit(6), ["sol", "gatos", "planta", "camino"]);
  });

  it("leaves out a word that holds a shorter word with the same meaning: picking the shorter would be right and shake", () => {
    const meaning = (target: string, base: string): WordItem => ({
      ...word(target),
      base: [base],
    });
    const pack: LanguagePack = {
      ...es,
      words: [
        meaning("padres", "parents"),
        meaning("padre", "parents"),
        meaning("girasol", "sunflower"),
        meaning("sol", "sun"),
      ],
    };

    assert.deepEqual(
      potWords(pack, pack.words, 7).map((w) => w.letters.join("")),
      ["padre", "girasol", "sol"],
    );
  });

  it("takes a word with the same letters once", () => {
    const pack = packOf("el capital", "la capital", "sol");

    assert.deepEqual(
      potWords(pack, pack.words, 7).map((w) => w.item.target),
      ["el capital", "sol"],
    );
  });

  it("takes only the words asked for, in their order", () => {
    const pack = packOf("sol", "luna", "mar");
    const [sol, luna, mar] = pack.words;

    assert.deepEqual(
      potWords(pack, [mar, sol], 5).map((w) => w.item.id),
      [mar.id, sol.id],
    );
    assert.ok(luna);
  });
});

describe("every pack", () => {
  /** The spec's count of 2026-12-24: tier 1 words of up to 5 letters, tiers 1–2 up to 6, all tiers up to 7; less the words that hold a shorter one of the same meaning (5 in Korean, 1 each in Japanese and Chinese). */
  const COUNTS: Record<string, [number, number, number, number]> = {
    ko: [2, 472, 745, 936],
    es: [3, 184, 487, 811],
    fr: [3, 236, 518, 843],
    pl: [3, 196, 452, 780],
    ja: [2, 347, 708, 948],
    "zh-CN": [2, 148, 374, 853],
    de: [3, 244, 572, 804],
    en: [3, 134, 422, 750],
  };

  for (const meta of listPacks()) {
    it(`${meta.id} has at least the words the spec counted`, async () => {
      const pack = await loadPack(meta.id);
      const counted = COUNTS[meta.target.code];
      const fit = (tier: number, side: number) =>
        potWords(
          pack,
          askableWords(pack).filter((w) => w.tier <= tier),
          side,
        ).length;

      assert.ok(counted, `no count for ${meta.target.code}`);
      assert.equal(shortestWord(pack), counted[0]);
      assert.ok(fit(1, 5) >= counted[1]);
      assert.ok(fit(2, 6) >= counted[2]);
      assert.ok(fit(3, 7) >= counted[3]);
    });
  }
});
