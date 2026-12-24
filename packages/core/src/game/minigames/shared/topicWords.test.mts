/**
 * Unit tests for topics (#593, #1004): which topics a pack offers for each
 * text, and the words and gap sentences each one has.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { listPacks, loadPack } from "../../../packs/index.ts";
import { TOPICS } from "../../../packs/topics.ts";
import type { LanguagePack, WordItem } from "../../../packs/types.ts";
import {
  inTopic,
  offeredTopics,
  topicGaps,
  topicWords,
  upToTier,
} from "./topicWords.ts";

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
