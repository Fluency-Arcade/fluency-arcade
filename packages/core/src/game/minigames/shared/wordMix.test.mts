/**
 * Unit tests for the word mix (#771): the words a solo game draws from for a
 * signed-in player, by WORDS FROM.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { WordbookGroups } from "../../../features/wordbook/wordbook.ts";
import type { LanguagePack } from "../../../packs/types.ts";
import { drawWords, firstWordsFrom, recallOrder, wordMix } from "./wordMix.ts";

const word = (id: string, tier: number, retired = false) => ({
  id,
  target: `t-${id}`,
  base: [`b-${id}`],
  tier,
  ...(retired ? { retired } : {}),
});

/** A pack of `n` tier-1 words w0…, `m` tier-3 words h0…, and one retired word. */
function packOf(n: number, m = 0): LanguagePack {
  return {
    meta: { id: "xx", target: { code: "xx" }, base: { code: "en" } },
    matching: {},
    words: [
      ...Array.from({ length: n }, (_, i) => word(`w${String(i)}`, 1)),
      ...Array.from({ length: m }, (_, i) => word(`h${String(i)}`, 3)),
      word("gone", 1, true),
    ],
    gaps: [],
    grammar: [],
    phrases: [],
  } as unknown as LanguagePack;
}

const ids = (words: readonly { id: string }[]) => words.map((w) => w.id);
const range = (prefix: string, from: number, to: number) =>
  Array.from({ length: to - from }, (_, i) => `${prefix}${String(from + i)}`);

describe("wordMix", () => {
  it("ALL NEW is 40 words never answered, from the difficulty's tiers", () => {
    const pack = packOf(60, 10);
    const book = range("w", 0, 10);
    const mix = ids(wordMix(pack, "easy", { book, wordsFrom: 0 }));

    assert.equal(mix.length, 40);
    assert.ok(mix.every((id) => id.startsWith("w") && !book.includes(id)));
  });

  it("ALL WORDBOOK is the Wordbook's first 40, lowest recall chance first, any tier", () => {
    const pack = packOf(60, 10);
    const book = [...range("h", 0, 10), ...range("w", 0, 50)];

    assert.deepEqual(
      ids(wordMix(pack, "easy", { book, wordsFrom: 100 })),
      book.slice(0, 40),
    );
  });

  it("HALF and 25% split the 40 between the Wordbook and new words", () => {
    const pack = packOf(100);
    const book = range("w", 0, 50);
    const half = ids(wordMix(pack, "easy", { book, wordsFrom: 50 }));
    const quarter = ids(wordMix(pack, "easy", { book, wordsFrom: 25 }));

    assert.deepEqual(half.slice(0, 20), book.slice(0, 20));
    assert.equal(half.filter((id) => !book.includes(id)).length, 20);
    assert.deepEqual(quarter.slice(0, 10), book.slice(0, 10));
    assert.equal(quarter.filter((id) => !book.includes(id)).length, 30);
  });

  it("new words fill the gap when the Wordbook runs short", () => {
    const pack = packOf(100);
    const book = range("w", 0, 10);
    const mix = ids(wordMix(pack, "easy", { book, wordsFrom: 100 }));

    assert.equal(mix.length, 40);
    assert.deepEqual(mix.slice(0, 10), book);
  });

  it("Wordbook words fill the gap when new words run short, still lowest recall first", () => {
    const pack = packOf(45);
    const book = range("w", 0, 35);
    const mix = ids(wordMix(pack, "easy", { book, wordsFrom: 0 }));

    assert.equal(mix.length, 40);
    assert.deepEqual(mix.slice(0, 30), book.slice(0, 30));
    assert.equal(mix.filter((id) => !book.includes(id)).length, 10);
  });

  it("is what there is when both sides together have fewer than 40", () => {
    const pack = packOf(12, 30);
    const book = ["h0", "h1", "w0"];

    assert.equal(wordMix(pack, "easy", { book, wordsFrom: 50 }).length, 14);
  });

  it("leaves out retired words and Wordbook items that aren't words", () => {
    const pack = packOf(20);
    const mix = ids(
      wordMix(pack, "easy", {
        book: ["gone", "grammar-1", "w0"],
        wordsFrom: 100,
      }),
    );

    assert.equal(mix[0], "w0");
    assert.ok(!mix.includes("gone") && !mix.includes("grammar-1"));
  });

  it("short of 40 in all, it never has fewer words than the tier list it replaces", () => {
    const pack = packOf(5, 30);
    const tierList = ["w0", "w1", "w2", "w3", "w4"];

    for (const wordsFrom of [0, 50, 100] as const) {
      const mix = ids(wordMix(pack, "easy", { book: ["w1", "w3"], wordsFrom }));

      assert.ok(tierList.every((id) => mix.includes(id)));
    }
  });

  it("with the tier cap, takes Wordbook words only up to the difficulty's tier", () => {
    const pack = packOf(60, 10);
    const book = [...range("h", 0, 10), ...range("w", 0, 50)];
    const mix = ids(
      wordMix(pack, "easy", { book, wordsFrom: 100, capBookTier: true }),
    );

    assert.deepEqual(mix, range("w", 0, 40));
  });

  it("with the tier cap, new words fill the gap the capped Wordbook leaves", () => {
    const pack = packOf(60, 30);
    const book = [...range("h", 0, 30), ...range("w", 0, 5)];
    const mix = ids(
      wordMix(pack, "easy", { book, wordsFrom: 100, capBookTier: true }),
    );

    assert.deepEqual(mix.slice(0, 5), range("w", 0, 5));
    assert.equal(mix.length, 40);
    assert.ok(mix.every((id) => id.startsWith("w")));
  });

  it("with the tier cap, short of 40 in all, it is the whole tier list", () => {
    const pack = packOf(5, 30);
    const mix = ids(
      wordMix(pack, "easy", {
        book: ["h0", "w1", "w3"],
        wordsFrom: 50,
        capBookTier: true,
      }),
    );

    assert.deepEqual(mix.toSorted(), range("w", 0, 5));
  });

  it("deals the new share in the order `random` shuffles it", () => {
    const pack = packOf(50);
    const a = ids(wordMix(pack, "easy", { book: [], wordsFrom: 0 }, () => 0));
    const b = ids(wordMix(pack, "easy", { book: [], wordsFrom: 0 }, () => 0));

    assert.deepEqual(a, b);
    assert.notDeepEqual(a, range("w", 0, 40));
  });
});

const day = (d: number) => new Date(Date.UTC(2026, 11, d));
const entry = (itemId: string, label: object, nextDue: number) => ({
  itemId,
  label,
  nextDue: day(nextDue),
});

describe("recallOrder", () => {
  it("puts DUE items first, lowest recall chance first, then the rest soonest due first", () => {
    const groups = {
      due: [
        entry("d-high", { label: "due", recall: 0.8, missedAt: null }, 1),
        entry("d-low", { label: "due", recall: 0.3, missedAt: day(2) }, 1),
      ],
      learning: [entry("l-late", { label: "learning", due: day(20) }, 20)],
      new: [entry("n-soon", { label: "new", answers: 1 }, 3)],
      solid: [entry("s", { label: "solid", stability: 40 }, 60)],
    } as unknown as WordbookGroups["groups"];

    assert.deepEqual(recallOrder(groups), [
      "d-low",
      "d-high",
      "n-soon",
      "l-late",
      "s",
    ]);
  });
});

describe("firstWordsFrom", () => {
  it("is ALL NEW under 30 Wordbook words in the pack, HALF from 30", () => {
    const pack = packOf(40);

    assert.equal(firstWordsFrom(pack, range("w", 0, 29)), 0);
    assert.equal(firstWordsFrom(pack, range("w", 0, 30)), 50);
  });

  it("counts only the Wordbook's words the pack still asks", () => {
    const pack = packOf(40);

    assert.equal(firstWordsFrom(pack, [...range("w", 0, 29), "gone", "g1"]), 0);
  });
});

describe("drawWords", () => {
  it("is the word mix with a WORDS FROM choice, the tier list without one", () => {
    const pack = packOf(10, 10);

    assert.deepEqual(
      ids(
        drawWords(pack, "easy", { book: ["h0", "h1"], wordsFrom: 100 }),
      ).slice(0, 2),
      ["h0", "h1"],
    );
    assert.deepEqual(
      ids(drawWords(pack, "easy", undefined)),
      range("w", 0, 10),
    );
  });
});
