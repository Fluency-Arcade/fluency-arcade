/**
 * Unit tests for the app Wordbook's WORDS / PHRASES switch (#1048): which
 * items each side lists, by core's split.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type {
  GroupedEntry,
  WordbookGroups,
} from "@fluency-arcade/core/features/wordbook/wordbook";
import { loadPack } from "@fluency-arcade/core/packs/index";

import { kindBook } from "./kindBook.ts";

const pack = await loadPack("es-en");
const entry = (itemId: string) => ({ itemId }) as GroupedEntry;
const ids = (rows: GroupedEntry[]) => rows.map((r) => r.itemId);
const book: WordbookGroups = {
  counts: { due: 2, learning: 2, new: 1, solid: 0 },
  tomorrow: 0,
  groups: {
    due: [entry("phrase.hello"), entry("el-agua.water")],
    learning: [entry("grammar.definite-article"), entry("phrase.good-morning")],
    new: [entry("la-verdad.truth")],
    solid: [],
  },
  whole: true,
  at: new Date(0),
};

describe("kindBook", () => {
  it("lists only phrases under PHRASES, each group counting its phrases", () => {
    const list = kindBook(pack, book, "phrases");

    assert.deepEqual(ids(list.groups.due), ["phrase.hello"]);
    assert.deepEqual(ids(list.groups.learning), ["phrase.good-morning"]);
    assert.deepEqual(ids(list.groups.new), []);
    assert.deepEqual(list.counts, { due: 1, learning: 1, new: 0, solid: 0 });
  });

  it("lists words and grammar points under WORDS", () => {
    const list = kindBook(pack, book, "words");

    assert.deepEqual(ids(list.groups.due), ["el-agua.water"]);
    assert.deepEqual(ids(list.groups.learning), ["grammar.definite-article"]);
    assert.deepEqual(ids(list.groups.new), ["la-verdad.truth"]);
    assert.deepEqual(list.counts, { due: 1, learning: 1, new: 1, solid: 0 });
  });

  it("lists a retired item, gone from the pack, under WORDS", () => {
    const retired = {
      ...book,
      groups: { ...book.groups, solid: [entry("gone.item")] },
    };

    assert.deepEqual(ids(kindBook(pack, retired, "words").groups.solid), [
      "gone.item",
    ]);
    assert.deepEqual(ids(kindBook(pack, retired, "phrases").groups.solid), []);
  });
});
