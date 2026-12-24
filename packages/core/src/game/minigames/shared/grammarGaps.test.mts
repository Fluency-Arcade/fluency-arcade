/**
 * Unit tests for grammar points under SENTENCES (#1005): which grammar
 * points a pack offers, the one a stored choice plays, and the gap
 * sentences a game deals with one chosen.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { gapsUpToTier } from "../../../packs/index.ts";
import type { LanguagePack } from "../../../packs/types.ts";
import { offeredGrammar, playedGrammar, sentencePool } from "./grammarGaps.ts";

const point = (id: string, tier: number, retired?: boolean) => ({
  id,
  kind: "grammar",
  target: `t-${id}`,
  base: `b-${id}`,
  tier,
  ...(retired ? { retired } : {}),
});

const gap = (id: string, tests: string, retired?: boolean) => ({
  id,
  kind: "gap",
  tests,
  sentence: `s-${id} ___`,
  translation: `tr-${id}`,
  answer: `t-${tests}`,
  options: [`t-${tests}`, "o1", "o2"],
  ...(retired ? { retired } : {}),
});

/** `n` gap sentences testing `tests`, ids `<tests>-0…`. */
const gapsFor = (tests: string, n: number, retired?: boolean) =>
  Array.from({ length: n }, (_, i) =>
    gap(`${tests}-${String(i)}`, tests, retired),
  );

const packOf = (
  grammar: ReturnType<typeof point>[],
  gaps: ReturnType<typeof gap>[],
): LanguagePack =>
  ({
    meta: { id: "xx", target: { code: "xx" }, base: { code: "en" } },
    matching: {},
    words: [],
    gaps,
    grammar,
    phrases: [],
  }) as unknown as LanguagePack;

const ids = (items: readonly { id: string }[]) => items.map((i) => i.id);

describe("offeredGrammar", () => {
  it("offers the points with at least 5 askable gap sentences, by tier then pack order", () => {
    const pack = packOf(
      [
        point("hard", 3),
        point("past", 2),
        point("topic", 1),
        point("four", 1),
        point("object", 1),
      ],
      [
        ...gapsFor("hard", 5),
        ...gapsFor("past", 9),
        ...gapsFor("topic", 5),
        ...gapsFor("four", 4),
        ...gapsFor("object", 6),
      ],
    );

    assert.deepEqual(ids(offeredGrammar(pack)), [
      "topic",
      "object",
      "past",
      "hard",
    ]);
  });

  it("counts only askable sentences and leaves retired points out", () => {
    const pack = packOf(
      [point("short", 1), point("old", 1, true)],
      [
        ...gapsFor("short", 4),
        gap("short-retired", "short", true),
        ...gapsFor("old", 8),
      ],
    );

    assert.deepEqual(offeredGrammar(pack), []);
  });

  it("offers one point at exactly 5, and none in a pack without grammar", () => {
    assert.deepEqual(
      ids(offeredGrammar(packOf([point("one", 2)], gapsFor("one", 5)))),
      ["one"],
    );
    assert.deepEqual(offeredGrammar(packOf([], gapsFor("word.x", 9))), []);
  });
});

describe("playedGrammar", () => {
  const pack = packOf(
    [point("topic", 1), point("four", 1), point("gone", 1, true)],
    [...gapsFor("topic", 5), ...gapsFor("four", 4), ...gapsFor("gone", 5)],
  );

  it("plays a chosen point the pack offers, as the pack's grammar item", () => {
    assert.equal(playedGrammar(pack, "topic")?.target, "t-topic");
  });

  it("plays ALL (undefined) for ALL, no choice, an unknown, retired or under-5 point", () => {
    assert.equal(playedGrammar(pack, "all"), undefined);
    assert.equal(playedGrammar(pack, null), undefined);
    assert.equal(playedGrammar(pack, ""), undefined);
    assert.equal(playedGrammar(pack, "grammar.elsewhere"), undefined);
    assert.equal(playedGrammar(pack, "gone"), undefined);
    assert.equal(playedGrammar(pack, "four"), undefined);
  });
});

describe("sentencePool", () => {
  const pack = packOf(
    [point("topic", 1), point("past", 3), point("four", 1)],
    [
      ...gapsFor("topic", 5),
      gap("topic-retired", "topic", true),
      ...gapsFor("past", 6),
      ...gapsFor("four", 4),
    ],
  );

  it("is the point's askable sentences at every difficulty, its tier aside", () => {
    for (const difficulty of ["easy", "normal", "hard"] as const) {
      assert.deepEqual(
        ids(sentencePool(pack, { difficulty, grammar: "past" })),
        ids(gapsFor("past", 6)),
      );
    }

    assert.deepEqual(
      ids(sentencePool(pack, { difficulty: "hard", grammar: "topic" })),
      ids(gapsFor("topic", 5)),
    );
  });

  it("plays a chosen point over an arcade run's sentences", () => {
    const arcade = { book: [], level: 1 } as const;

    assert.deepEqual(
      ids(sentencePool(pack, { difficulty: "easy", grammar: "past", arcade })),
      ids(gapsFor("past", 6)),
    );
  });

  it("is the difficulty's sentences under ALL, an unknown point or one under 5", () => {
    for (const grammar of [undefined, "grammar.elsewhere", "four"]) {
      assert.deepEqual(
        ids(sentencePool(pack, { difficulty: "easy", grammar })),
        ids(gapsUpToTier(pack, 1)),
      );
    }
  });
});
