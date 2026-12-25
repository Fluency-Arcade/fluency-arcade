/**
 * Unit tests for Numbers' COUNT rounds: how a count is drawn and said, and
 * the checks `pnpm check:packs` runs on a pack's counters.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { seededRandom } from "../../../lib/random.ts";
import { loadPack } from "../../../packs/index.ts";
import type { PackMeta, WordItem } from "../../../packs/types.ts";
import { counterProblems, drawCount, sayCount } from "./counters.ts";

type Counters = NonNullable<PackMeta["counters"]>;

const korean = await loadPack("ko-en");
const japanese = await loadPack("ja-en");
const chinese = await loadPack("zh-en");

const word = (id: string, retired?: boolean): WordItem => ({
  id,
  kind: "word",
  wordType: "noun",
  target: id,
  base: [id],
  tier: 1,
  ...(retired ? { retired } : {}),
});

const counters = (items: Counters["items"], said = "{word} {count}") => ({
  said,
  items,
});

describe("drawCount", () => {
  const counts = (harder: boolean) => {
    const random = seededRandom(`counts ${String(harder)}`);
    const list = korean.meta.counters;

    assert.ok(list);

    return Array.from({ length: 400 }, () => drawCount(list, harder, random));
  };

  it("asks 1 to 10 early, and up to 30 once harder", () => {
    const early = counts(false).map((p) => p.count);
    const later = counts(true).map((p) => p.count);

    assert.ok(early.every((n) => n >= 1 && n <= 10));
    assert.ok(early.includes(1) && early.includes(10));
    assert.ok(later.every((n) => n >= 1 && n <= 30));
    assert.ok(later.some((n) => n > 10) && later.includes(30));
  });

  it("names one of the pack's counters", () => {
    const items = korean.meta.counters?.items ?? [];

    for (const p of counts(false)) {
      assert.ok(
        items.some((c) => c.itemId === p.itemId && c.counter === p.counter),
      );
    }

    assert.equal(
      new Set(counts(false).map((p) => p.itemId)).size,
      new Set(items.map((c) => c.itemId)).size,
    );
  });
});

describe("sayCount", () => {
  const say = (
    pack: typeof korean,
    itemId: string,
    counter: string,
    count: number,
  ) => sayCount(pack, { kind: "count", count, itemId, counter });

  it("puts the word and the count where the pack says, in digits", () => {
    assert.equal(say(korean, "사과.apple", "개", 3), "사과 3개");
    assert.equal(say(japanese, "猫.cat", "匹", 3), "猫3匹");
    assert.equal(say(chinese, "苹果.apple", "个", 3), "3个苹果");
  });

  it("throws for a pack with no counters or an item it lacks", () => {
    const english = {
      ...korean,
      meta: { ...korean.meta, counters: undefined },
    };

    assert.throws(() => say(english, "사과.apple", "개", 3));
    assert.throws(() => say(korean, "nothing.here", "개", 3));
  });
});

describe("counterProblems", () => {
  const words = [word("a"), word("b"), word("old", true)];

  it("passes a list of word items, each once", () => {
    assert.deepEqual(
      counterProblems(
        counters([
          { itemId: "a", counter: "개" },
          { itemId: "b", counter: "명" },
        ]),
        words,
      ),
      [],
    );
  });

  it("names an item that is missing, retired or listed twice", () => {
    const problems = counterProblems(
      counters([
        { itemId: "a", counter: "개" },
        { itemId: "a", counter: "명" },
        { itemId: "gone", counter: "개" },
        { itemId: "old", counter: "개" },
      ]),
      words,
    );

    assert.equal(problems.length, 3);
    assert.match(problems[0] ?? "", /a: listed twice/);
    assert.match(problems[1] ?? "", /gone: not a word item/);
    assert.match(problems[2] ?? "", /old: retired/);
  });

  it("needs {word} and {count} once each in how a count is said", () => {
    const items = [{ itemId: "a", counter: "개" }];

    assert.equal(counterProblems(counters(items, "{count}"), words).length, 1);
    assert.equal(
      counterProblems(counters(items, "{word} {count} {count}"), words).length,
      1,
    );
  });

  it("passes the Korean, Japanese and Chinese packs, each with about 8", () => {
    for (const pack of [korean, japanese, chinese]) {
      const list = pack.meta.counters;

      assert.ok(list, pack.meta.id);
      assert.deepEqual(counterProblems(list, pack.words), []);
      assert.ok(list.items.length >= 6 && list.items.length <= 10);
    }
  });
});
