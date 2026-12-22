/**
 * Unit tests for the Wordbook's WORDS / PHRASES switch (#1047): which items
 * each side lists, and the server's cut of the chosen side's groups.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { Item } from "../../packs/types.ts";
import {
  countTarget,
  cutToKind,
  kindList,
  kindOfItem,
  kindWith,
} from "./bookKinds.ts";
import { byLabel } from "./itemLabel.ts";
import { NO_FILTERS } from "./wordbookFilter.ts";

const entry = (itemId: string) => ({ itemId });
const ids = (rows: { itemId: string }[]) => rows.map((r) => r.itemId);
const kindOf = (itemId: string) =>
  itemId.startsWith("p") ? ("phrases" as const) : ("words" as const);
const book = {
  counts: { due: 3, learning: 2, new: 0, solid: 1 },
  tomorrow: 4,
  groups: {
    due: [entry("w1"), entry("p1"), entry("w2")],
    learning: [entry("p2"), entry("p3")],
    new: [],
    solid: [entry("g1")],
  },
  whole: true,
  at: new Date(0),
};

describe("kindOfItem", () => {
  it("lists phrase items under PHRASES, words and grammar points under WORDS", () => {
    const of = (kind: Item["kind"]) => kindOfItem({ kind } as Item);

    assert.equal(of("phrase"), "phrases");
    assert.equal(of("word"), "words");
    assert.equal(of("grammar"), "words");
    assert.equal(kindOfItem(undefined), "words");
  });
});

describe("kindWith", () => {
  it("keeps the chosen kind while no topic is set", () => {
    assert.equal(kindWith("phrases", NO_FILTERS), "phrases");
    assert.equal(kindWith("words", NO_FILTERS), "words");
  });

  it("lists WORDS while a topic is set, as only words carry topics", () => {
    assert.equal(
      kindWith("phrases", { ...NO_FILTERS, topic: "food" }),
      "words",
    );
  });
});

describe("cutToKind", () => {
  it("keeps the chosen kind's first rows in each group, the boards' counts over every item", () => {
    const cut = cutToKind(
      book,
      "words",
      kindOf,
      byLabel(() => 1),
    );

    assert.deepEqual(ids(cut.groups.due), ["w1"]);
    assert.deepEqual(ids(cut.groups.learning), []);
    assert.deepEqual(ids(cut.groups.solid), ["g1"]);
    assert.deepEqual(cut.listed, { due: 2, learning: 0, new: 0, solid: 1 });
    assert.deepEqual(cut.counts, book.counts);
    assert.equal(cut.tomorrow, 4);
    assert.equal(cut.whole, false);
  });

  it("sends every item of both kinds whole, for the browser to split", () => {
    const cut = cutToKind(book, "phrases", kindOf, "all");

    assert.deepEqual(cut.groups, book.groups);
    assert.deepEqual(cut.listed, { due: 1, learning: 2, new: 0, solid: 0 });
    assert.equal(cut.whole, true);
  });
});

describe("kindList", () => {
  it("lists the server's cut as it came", () => {
    const cut = cutToKind(
      book,
      "phrases",
      kindOf,
      byLabel(() => 1),
    );
    const list = kindList(cut, "phrases", kindOf);

    assert.deepEqual(ids(list.groups.learning), ["p2"]);
    assert.deepEqual(list.counts, { due: 1, learning: 2, new: 0, solid: 0 });
    assert.equal(list.whole, false);
  });

  it("splits a whole book by the kind the browser chose, whichever the server cut for", () => {
    const whole = cutToKind(book, "words", kindOf, "all");
    const list = kindList(whole, "phrases", kindOf);

    assert.deepEqual(ids(list.groups.due), ["p1"]);
    assert.deepEqual(ids(list.groups.learning), ["p2", "p3"]);
    assert.deepEqual(list.counts, { due: 1, learning: 2, new: 0, solid: 0 });
    assert.equal(list.whole, true);
  });
});

describe("countTarget", () => {
  it("leads to the group on screen", () => {
    assert.equal(countTarget({ total: 3, matched: null }), "here");
    assert.equal(countTarget({ total: 3, matched: 1 }), "here");
  });

  it("leads to the other kind's list when the chosen kind has none of the label", () => {
    assert.equal(countTarget({ total: 0, matched: null }), "other");
  });

  it("leads nowhere while the search or filters hide its group (NO MATCHES among them)", () => {
    assert.equal(countTarget({ total: 3, matched: 0 }), null);
    assert.equal(countTarget({ total: 0, matched: 0 }), null);
  });
});
