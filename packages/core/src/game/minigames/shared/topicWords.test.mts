/**
 * Unit tests for topics (#593, #1004): which topics a pack offers for each
 * text, the topic a stored choice plays, and the words and gap sentences a
 * game draws with one chosen.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { listPacks, loadPack } from "../../../packs/index.ts";
import { TOPICS } from "../../../packs/topics.ts";
import type { LanguagePack, WordItem } from "../../../packs/types.ts";
import { gapPool } from "../gap-guard/gapGuardRounds.ts";
import {
  drawGaps,
  inTopic,
  offeredTopics,
  playedTopic,
  topicGaps,
  topicWords,
  upToTier,
} from "./topicWords.ts";
import { drawWords, wordMix } from "./wordMix.ts";

interface Spec {
  topics?: string[];
  tier?: number;
  retired?: boolean;
}

const word = (id: string, { topics, tier = 1, retired }: Spec = {}) => ({
  id,
  target: `t-${id}`,
  base: [`b-${id}`],
  tier,
  ...(topics ? { topics } : {}),
  ...(retired ? { retired } : {}),
});

/** `n` words `<prefix>0…` with the same spec. */
const many = (prefix: string, n: number, spec: Spec = {}) =>
  Array.from({ length: n }, (_, i) => word(`${prefix}${String(i)}`, spec));

/** A gap sentence testing `tests`, tagged with `topics`. */
const gap = (
  id: string,
  tests: string,
  { topics, retired }: Omit<Spec, "tier"> = {},
) => ({
  id,
  kind: "gap",
  tests,
  sentence: `s-${id} ___`,
  translation: `tr-${id}`,
  answer: `t-${tests}`,
  options: [`t-${tests}`, "o1", "o2"],
  ...(topics ? { topics } : {}),
  ...(retired ? { retired } : {}),
});

/** `n` gap sentences `<prefix>0…`, each testing `tests`, with the same tags. */
const manyGaps = (
  prefix: string,
  n: number,
  tests: string,
  spec: Omit<Spec, "tier"> = {},
) =>
  Array.from({ length: n }, (_, i) =>
    gap(`${prefix}${String(i)}`, tests, spec),
  );

const packOf = (
  words: ReturnType<typeof word>[],
  gaps: ReturnType<typeof gap>[] = [],
): LanguagePack =>
  ({
    meta: { id: "xx", target: { code: "xx" }, base: { code: "en" } },
    matching: {},
    words,
    gaps,
    grammar: [],
    phrases: [],
  }) as unknown as LanguagePack;

const ids = (words: readonly { id: string }[]) => words.map((w) => w.id);
const sorted = (words: readonly { id: string }[]) => ids(words).toSorted();

describe("topicWords", () => {
  it("is the askable words tagged with the topic, retired ones left out", () => {
    const pack = packOf([
      word("apple", { topics: ["food"] }),
      word("bus", { topics: ["travel"] }),
      word("menu", { topics: ["town", "food"] }),
      word("old", { topics: ["food"], retired: true }),
      word("big"),
    ]);

    assert.deepEqual(ids(topicWords(pack, "food")), ["apple", "menu"]);
  });
});

describe("inTopic", () => {
  it("keeps the ids of the topic's askable words, in their order", () => {
    const pack = packOf([
      word("apple", { topics: ["food"] }),
      word("bus", { topics: ["travel"] }),
      word("menu", { topics: ["town", "food"] }),
      word("old", { topics: ["food"], retired: true }),
      word("big"),
    ]);

    assert.deepEqual(
      inTopic(pack, "food", ["menu", "bus", "old", "big", "phrase-1", "apple"]),
      ["menu", "apple"],
    );
  });
});

describe("offeredTopics", () => {
  it("offers, in the topic list's order, the topics with at least 20 askable words", () => {
    const pack = packOf([
      ...many("t", 20, { topics: ["travel"] }),
      ...many("f", 25, { topics: ["food"] }),
      ...many("h", 19, { topics: ["home"] }),
      ...many("r", 5, { topics: ["home"], retired: true }),
    ]);

    assert.deepEqual(offeredTopics(pack, "words"), ["food", "travel"]);
  });

  it("offers none in a pack with no tags", () => {
    assert.deepEqual(offeredTopics(packOf(many("w", 50)), "words"), []);
  });

  // The mobile app's BREAKDOWN skeleton lists every topic until the pack is in (#1034): a pack that offers fewer needs another skeleton there.
  it("offers every topic in every pack", async () => {
    const packs = await Promise.all(listPacks().map(({ id }) => loadPack(id)));

    for (const pack of packs) {
      assert.deepEqual(offeredTopics(pack, "words"), TOPICS, pack.meta.id);
    }
  });

  it("offers for SENTENCES the topics with at least 20 askable gap sentences, whatever their words' tags", () => {
    const pack = packOf(
      [...many("f", 30, { topics: ["food"] }), word("bus")],
      [
        ...manyGaps("gt", 20, "bus", { topics: ["travel"] }),
        ...manyGaps("gh", 19, "bus", { topics: ["home", "travel"] }),
        ...manyGaps("gr", 5, "bus", { topics: ["home"], retired: true }),
        ...manyGaps("gx", 40, "f0"),
      ],
    );

    assert.deepEqual(offeredTopics(pack, "sentences"), ["travel"]);
    assert.deepEqual(offeredTopics(pack, "words"), ["food"]);
  });
});

describe("topicGaps", () => {
  it("is the askable gap sentences tagged with the topic, retired ones left out", () => {
    const pack = packOf(
      [word("bus"), word("old", { retired: true })],
      [
        gap("g1", "bus", { topics: ["travel"] }),
        gap("g2", "bus", { topics: ["food", "travel"] }),
        gap("g3", "bus", { topics: ["travel"], retired: true }),
        gap("g4", "old", { topics: ["travel"] }),
        gap("g5", "bus"),
      ],
    );

    assert.deepEqual(ids(topicGaps(pack, "travel")), ["g1", "g2"]);
  });
});

describe("playedTopic", () => {
  const pack = packOf(many("f", 20, { topics: ["food"] }));

  it("plays the stored topic where the pack offers it", () => {
    assert.equal(playedTopic(pack, "food", "words"), "food");
  });

  it("plays ALL (undefined) for ALL, a topic the pack doesn't offer, or a stored value that isn't a topic", () => {
    assert.equal(playedTopic(pack, "all", "words"), undefined);
    assert.equal(playedTopic(pack, "travel", "words"), undefined);
    assert.equal(playedTopic(pack, "nonsense", "words"), undefined);
  });

  it("plays ALL for a topic offered for the other text only", () => {
    const both = packOf(
      [...many("f", 20, { topics: ["food"] }), word("bus")],
      manyGaps("g", 20, "bus", { topics: ["travel"] }),
    );

    assert.equal(playedTopic(both, "travel", "sentences"), "travel");
    assert.equal(playedTopic(both, "food", "sentences"), undefined);
    assert.equal(playedTopic(both, "food", "words"), "food");
    assert.equal(playedTopic(both, "travel", "words"), undefined);
  });
});

describe("upToTier", () => {
  const words = [
    ...many("a", 3, { tier: 1 }),
    ...many("b", 4, { tier: 2 }),
    ...many("c", 5, { tier: 3 }),
  ] as unknown as WordItem[];
  const tier = (w: WordItem) => w.tier;

  it("is the words up to the tier when they are enough", () => {
    assert.deepEqual(ids(upToTier(words, 1, 3, tier)), ["a0", "a1", "a2"]);
  });

  it("tops up with the next tier whole, lowest first, until there are enough", () => {
    assert.equal(upToTier(words, 1, 5, tier).length, 7);
    assert.equal(upToTier(words, 1, 8, tier).length, 12);
    assert.equal(upToTier(words, 2, 8, tier).length, 12);
  });

  it("is every word when even all tiers fall short", () => {
    assert.equal(upToTier(words, 1, 100, tier).length, 12);
  });

  it("reads each item's tier with `tierOf`", () => {
    const items = [
      { id: "x", t: 1 },
      { id: "y", t: 3 },
    ];

    assert.deepEqual(ids(upToTier(items, 1, 1, (i) => i.t)), ["x"]);
    assert.deepEqual(ids(upToTier(items, 1, 2, (i) => i.t)), ["x", "y"]);
  });
});

describe("drawGaps", () => {
  // Travel sentences: 8 testing a tier-1 word, 15 tier 2, 10 tier 3; plenty off topic.
  const pack = packOf(
    [word("w1", { tier: 1 }), word("w2", { tier: 2 }), word("w3", { tier: 3 })],
    [
      ...manyGaps("t1-", 8, "w1", { topics: ["travel"] }),
      ...manyGaps("t2-", 15, "w2", { topics: ["travel"] }),
      ...manyGaps("t3-", 10, "w3", { topics: ["travel", "town"] }),
      ...manyGaps("x", 60, "w1"),
    ],
  );
  const travel = new Set(ids(topicGaps(pack, "travel")));

  it("deals only the topic's sentences, at every difficulty", () => {
    for (const difficulty of ["easy", "normal", "hard"] as const) {
      const gaps = drawGaps(pack, difficulty, "travel");

      assert.ok(gaps.length > 0);
      assert.ok(gaps.every((g) => travel.has(g.id)));
    }
  });

  it("tops a short topic up with its sentences testing higher tiers, lowest first", () => {
    // 8 at tier 1 are short of 20: all of tier 2 joins, tier 3 doesn't.
    assert.deepEqual(
      sorted(drawGaps(pack, "easy", "travel")),
      [...range("t1-", 0, 8), ...range("t2-", 0, 15)].toSorted(),
    );
    assert.equal(drawGaps(pack, "normal", "travel").length, 23);
    assert.equal(drawGaps(pack, "hard", "travel").length, 33);
  });

  it("is the difficulty's gap sentences as before under ALL", () => {
    for (const difficulty of ["easy", "normal", "hard"] as const) {
      assert.deepEqual(
        ids(drawGaps(pack, difficulty, undefined)),
        ids(gapPool(pack, difficulty)),
      );
    }
  });
});

describe("drawWords with a topic", () => {
  // 8 food words at tier 1, 15 at tier 2, 10 at tier 3; plenty off topic.
  const pack = packOf([
    ...many("f1-", 8, { topics: ["food"], tier: 1 }),
    ...many("f2-", 15, { topics: ["food"], tier: 2 }),
    ...many("f3-", 10, { topics: ["food"], tier: 3 }),
    ...many("x", 60, { tier: 1 }),
  ]);
  const food = new Set(ids(topicWords(pack, "food")));

  it("draws only the topic's words, at every difficulty", () => {
    for (const difficulty of ["easy", "normal", "hard"] as const) {
      const words = drawWords(pack, difficulty, undefined, "food");

      assert.ok(words.length > 0);
      assert.ok(words.every((w) => food.has(w.id)));
    }
  });

  it("tops a short topic up with its higher tiers, lowest first", () => {
    const easy = drawWords(pack, "easy", undefined, "food");

    // 8 at tier 1 are short of 20: all of tier 2 joins, tier 3 doesn't.
    assert.equal(easy.length, 23);
    assert.ok(easy.every((w) => w.tier <= 2));
    assert.equal(drawWords(pack, "hard", undefined, "food").length, 33);
  });

  it("draws the tier list as before under ALL", () => {
    assert.equal(drawWords(pack, "easy", undefined).length, 68);
  });
});

describe("wordMix with a topic", () => {
  const pack = packOf([
    ...many("f", 50, { topics: ["food"] }),
    ...many("g", 10, { topics: ["food"], tier: 3 }),
    ...many("x", 60),
  ]);
  const food = new Set(ids(topicWords(pack, "food")));

  it("takes the Wordbook side from the account's Wordbook words in the topic, lowest recall chance first", () => {
    const book = ["x0", "f9", "x1", "f3", "g2", "f7"];
    const mix = ids(
      wordMix(pack, "easy", { book, wordsFrom: 100, topic: "food" }),
    );

    assert.deepEqual(mix.slice(0, 4), ["f9", "f3", "g2", "f7"]);
    assert.ok(mix.every((id) => food.has(id)));
    assert.equal(mix.length, 40);
  });

  it("takes the new side from the topic's never-answered words", () => {
    const book = ["f0", "f1", "x2"];
    const mix = wordMix(pack, "easy", { book, wordsFrom: 0, topic: "food" });

    assert.equal(mix.length, 40);
    assert.ok(mix.every((w) => food.has(w.id) && w.tier === 1));
    assert.ok(!ids(mix).includes("f0"));
  });

  it("tops the new side up with the topic's higher tiers when it is short", () => {
    const book = range("f", 0, 30);
    const mix = wordMix(pack, "easy", { book, wordsFrom: 0, topic: "food" });

    // 20 tier-1 food words are new, short of 40: the tier-3 ten join them, then the Wordbook fills the rest.
    assert.equal(mix.length, 40);
    assert.ok(mix.every((w) => food.has(w.id)));
    assert.deepEqual(
      sorted(mix.filter((w) => w.tier === 3)),
      range("g", 0, 10).toSorted(),
    );
  });

  it("draws both sides from the topic through drawWords", () => {
    const mix = drawWords(
      pack,
      "easy",
      { book: ["x0", "f1"], wordsFrom: 50 },
      "food",
    );

    assert.ok(mix.every((w) => food.has(w.id)));
  });
});

function range(prefix: string, from: number, to: number) {
  return Array.from(
    { length: to - from },
    (_, i) => `${prefix}${String(from + i)}`,
  );
}
