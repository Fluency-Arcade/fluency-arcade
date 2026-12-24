/**
 * Unit tests for the arcade's words (#1247): what a run of Wordbies,
 * Dance-off or Avalanche run deals, at every difficulty.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { askableGaps, itemTier, loadPack } from "../../packs/index.ts";
import type { LanguagePack } from "../../packs/types.ts";
import type { WordbookGroups } from "../wordbook/wordbook.ts";
import { arcadeGaps, arcadeWords, recallOrder } from "./arcadeWords.ts";

const word = (id: string, tier: number) => ({
  id,
  target: `t-${id}`,
  base: [`b-${id}`],
  tier,
});

const range = (prefix: string, n: number) =>
  Array.from({ length: n }, (_, i) => `${prefix}${String(i)}`);

/** A pack with `a` tier-1 words a0…, `b` tier-2 b0… and `c` tier-3 c0…, and one retired word. */
function packOf(a: number, b = 0, c = 0): LanguagePack {
  return {
    meta: { id: "xx", target: { code: "xx" }, base: { code: "en" } },
    matching: {},
    words: [
      ...range("a", a).map((id) => word(id, 1)),
      ...range("b", b).map((id) => word(id, 2)),
      ...range("c", c).map((id) => word(id, 3)),
      { ...word("gone", 1), retired: true },
    ],
    gaps: [],
    grammar: [],
    phrases: [],
  } as unknown as LanguagePack;
}

const ids = (words: readonly { id: string }[]) => words.map((w) => w.id);

describe("arcadeWords", () => {
  it("deals 30 Wordbook words most due first, then 10 never answered", () => {
    const pack = packOf(60, 20, 20);
    // Most due first, any tier.
    const book = [...range("c", 20), ...range("a", 20)];
    const words = ids(arcadeWords(pack, { book, level: 1 }));

    assert.deepEqual(words.slice(0, 30), book.slice(0, 30));
    assert.equal(words.length, 40);
    assert.ok(words.slice(30).every((id) => !book.includes(id)));
  });

  it("gives a new account 10 new words, not filled with more", () => {
    assert.equal(arcadeWords(packOf(60), { book: [], level: 1 }).length, 10);
  });

  it("deals a short Wordbook side with 10 new words only", () => {
    const words = arcadeWords(packOf(60), { book: range("a", 5), level: 1 });

    assert.equal(words.length, 15);
  });

  it("fills a short new side from the Wordbook", () => {
    const pack = packOf(44);
    const words = ids(arcadeWords(pack, { book: range("a", 40), level: 1 }));

    // 4 never answered, so 36 from the Wordbook.
    assert.deepEqual(words.slice(0, 36), range("a", 36));
    assert.deepEqual(words.slice(36).sort(), ["a40", "a41", "a42", "a43"]);
  });

  it("leaves retired words out", () => {
    const words = ids(arcadeWords(packOf(3), { book: ["gone"], level: 1 }));

    assert.deepEqual(words.sort(), ["a0", "a1", "a2"]);
  });

  it("starts new words at the word level, lowest tier first, then wraps to the tiers below", () => {
    const tiers = (level: 1 | 2 | 3, book: string[] = []) =>
      arcadeWords(packOf(4, 4, 4), { book, level }).map((w) => w.tier);

    assert.deepEqual(tiers(1), [1, 1, 1, 1, 2, 2, 2, 2, 3, 3]);
    assert.deepEqual(tiers(2), [2, 2, 2, 2, 3, 3, 3, 3, 1, 1]);
    assert.deepEqual(tiers(3), [3, 3, 3, 3, 1, 1, 1, 1, 2, 2]);
    // Answered words are left out of the new side, so a level's tier runs out sooner.
    assert.deepEqual(
      tiers(2, range("b", 3)).slice(3),
      [2, 3, 3, 3, 3, 1, 1, 1, 1],
    );
  });

  it("shuffles new words within a tier", () => {
    const pack = packOf(40);
    const first = (random: () => number) =>
      ids(arcadeWords(pack, { book: [], level: 1 }, new Set(), random));
    const sequence = (seed: number) => () => {
      seed = (seed * 9301 + 49297) % 233280;

      return seed / 233280;
    };

    assert.notDeepEqual(first(sequence(1)), first(sequence(2)));
  });

  it("gives a guest every tier 1 word", () => {
    const words = arcadeWords(packOf(50, 10, 10), { book: null, level: 3 });

    assert.deepEqual(ids(words), range("a", 50));
  });

  it("leaves out the words asked to, and is empty once none are left", () => {
    const pack = packOf(12);
    const book = range("a", 2);
    const dealt = new Set(range("a", 11));

    assert.deepEqual(ids(arcadeWords(pack, { book, level: 1 }, dealt)), [
      "a11",
    ]);
    assert.deepEqual(
      arcadeWords(pack, { book, level: 1 }, new Set(range("a", 12))),
      [],
    );
  });
});

const ko = await loadPack("ko-en");

describe("arcadeGaps", () => {
  const gaps = askableGaps(ko);
  const tested = [...new Set(gaps.map((g) => g.tests))];

  it("deals 30 sentences testing Wordbook items most due first, then 10 testing items never answered", () => {
    // Most due first: the pack's last tested items.
    const book = tested.slice(-60).reverse();
    const dealt = arcadeGaps(ko, gaps, { book, level: 1 });
    const rank = dealt.slice(0, 30).map((g) => book.indexOf(g.tests));

    assert.equal(dealt.length, 40);
    assert.ok(rank.every((r, i) => r >= 0 && r >= (rank[i - 1] ?? 0)));
    assert.ok(dealt.slice(30).every((g) => !book.includes(g.tests)));
  });

  it("starts the new sentences at the word level, by their tested item's tier", () => {
    const dealt = arcadeGaps(ko, gaps, { book: [], level: 2 });

    assert.equal(dealt.length, 10);
    assert.ok(dealt.every((g) => itemTier(ko, g.tests) === 2));
  });

  it("gives a guest the sentences testing tier 1 items", () => {
    const dealt = arcadeGaps(ko, gaps, { book: null, level: 1 });

    assert.ok(dealt.length > 0);
    assert.ok(dealt.every((g) => itemTier(ko, g.tests) === 1));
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
