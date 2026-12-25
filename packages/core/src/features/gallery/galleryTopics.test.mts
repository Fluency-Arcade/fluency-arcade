/**
 * Unit tests for the gallery's topics (#1292): each offered topic's words,
 * those met and those painted, from the pack and the account's labels.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { LanguagePack } from "../../packs/types.ts";
import type { Label } from "../wordbook/itemLabel.ts";
import { galleryTopics } from "./galleryTopics.ts";
import { isFinished } from "./paintedCells.ts";

const word = (id: string, topics?: string[], retired = false) => ({
  id,
  target: id,
  base: [id],
  tier: 1,
  ...(topics ? { topics } : {}),
  ...(retired ? { retired } : {}),
});

/** `n` words tagged with `topic`, ids `<topic>0`, `<topic>1`, … */
const many = (topic: string, n = 20) =>
  Array.from({ length: n }, (_, i) => word(`${topic}${String(i)}`, [topic]));

const packOf = (words: ReturnType<typeof word>[]) =>
  ({ words, gaps: [], grammar: [], phrases: [] }) as unknown as LanguagePack;

/** Items with labels: the first `n` of a topic's words, each `label`. */
const labelled = (topic: string, n: number, label: Label = "solid") =>
  Array.from({ length: n }, (_, i) => ({
    itemId: `${topic}${String(i)}`,
    label: { label } as never,
  }));

describe("galleryTopics", () => {
  it("has the offered topics in the topics' order, each with all its words", () => {
    const pack = packOf([
      ...many("travel", 35),
      ...many("food", 44),
      ...many("home"),
    ]);

    assert.deepEqual(galleryTopics(pack, []), [
      { topic: "food", words: 44, met: 0, painted: 0 },
      { topic: "home", words: 20, met: 0, painted: 0 },
      { topic: "travel", words: 35, met: 0, painted: 0 },
    ]);
  });

  it("leaves out a topic the pack doesn't offer", () => {
    const pack = packOf([...many("food"), ...many("home", 19)]);

    assert.deepEqual(
      galleryTopics(pack, labelled("home", 5)).map((t) => t.topic),
      ["food"],
    );
  });

  it("counts a labelled word as met, and as painted when it is SOLID", () => {
    const pack = packOf([...many("food", 44), ...many("home")]);
    const items = [
      ...labelled("food", 31),
      ...labelled("food", 36)
        .slice(31)
        .map((i) => ({
          ...i,
          label: { label: "learning" } as never,
        })),
      ...labelled("food", 38)
        .slice(36)
        .map((i) => ({
          ...i,
          label: { label: "due" } as never,
        })),
      ...labelled("food", 40)
        .slice(38)
        .map((i) => ({
          ...i,
          label: { label: "new" } as never,
        })),
    ];

    assert.deepEqual(galleryTopics(pack, items), [
      { topic: "food", words: 44, met: 40, painted: 31 },
      { topic: "home", words: 20, met: 0, painted: 0 },
    ]);
  });

  it("counts a word in two topics in both", () => {
    const pack = packOf([
      ...many("food", 19),
      ...many("home", 19),
      word("kitchen", ["food", "home"]),
    ]);
    const items = [{ itemId: "kitchen", label: { label: "solid" } as never }];

    assert.deepEqual(galleryTopics(pack, items), [
      { topic: "food", words: 20, met: 1, painted: 1 },
      { topic: "home", words: 20, met: 1, painted: 1 },
    ]);
  });

  it("moves a word that leaves SOLID from painted to sketched", () => {
    const pack = packOf(many("food"));
    const at = (label: Label) =>
      galleryTopics(pack, [
        ...labelled("food", 4),
        { itemId: "food4", label: { label } as never },
      ]).at(0);

    assert.deepEqual(at("solid"), {
      topic: "food",
      words: 20,
      met: 5,
      painted: 5,
    });
    assert.deepEqual(at("due"), {
      topic: "food",
      words: 20,
      met: 5,
      painted: 4,
    });
  });

  it("ignores items that aren't a topic's askable words: a sentence, a retired word, an id the pack lost", () => {
    const pack = packOf([
      ...many("food"),
      word("old", ["food"], true),
      word("untagged"),
    ]);
    const items = ["old", "untagged", "gap1", "gone"].map((itemId) => ({
      itemId,
      label: { label: "solid" } as never,
    }));

    assert.deepEqual(galleryTopics(pack, items), [
      { topic: "food", words: 20, met: 0, painted: 0 },
    ]);
  });

  it("is empty for a pack that offers no topic", () => {
    assert.deepEqual(galleryTopics(packOf([word("a"), word("b")]), []), []);
  });
});

describe("isFinished", () => {
  it("is a picture with every word painted", () => {
    assert.equal(isFinished({ words: 44, met: 44, painted: 44 }), true);
    assert.equal(isFinished({ words: 44, met: 44, painted: 43 }), false);
    assert.equal(isFinished({ words: 44, met: 0, painted: 0 }), false);
  });

  it("is never a topic with no words", () => {
    assert.equal(isFinished({ words: 0, met: 0, painted: 0 }), false);
  });
});
