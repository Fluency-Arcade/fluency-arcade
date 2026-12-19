/**
 * Unit tests for the word stats page's URL (#647): the time range and the
 * games chosen for the compare chart, left out at their defaults.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  chipHref,
  readChosen,
  readItemId,
  readRange,
  wordStatsHref,
} from "./wordStatsPageUrl.ts";

const KEYS = ["wordbies", "matching-pairs.toBase", "word-strike.toTarget"];

describe("wordStatsHref", () => {
  it("leaves out 30 DAYS and every game chosen", () => {
    assert.equal(
      wordStatsHref("w-12", "30d", KEYS, KEYS),
      "/wordbook/words/w-12",
    );
  });

  it("names another range and the games chosen", () => {
    assert.equal(
      wordStatsHref("w-12", "7d", ["wordbies", "word-strike.toTarget"], KEYS),
      "/wordbook/words/w-12?range=7d&games=wordbies%2Cword-strike.toTarget",
    );
  });
});

describe("readRange", () => {
  it("reads 7 DAYS and ALL TIME, and 30 DAYS when missing or unknown", () => {
    assert.deepEqual(
      [{ range: "7d" }, { range: "all" }, {}, { range: "1y" }].map(readRange),
      ["7d", "all", "30d", "30d"],
    );
  });
});

describe("readChosen", () => {
  it("chooses every game when the URL names none", () => {
    assert.deepEqual(readChosen({}, KEYS), KEYS);
  });

  it("keeps the games named, in the page's order, and drops unknown ones", () => {
    assert.deepEqual(
      readChosen({ games: "word-strike.toTarget,nope,wordbies" }, KEYS),
      ["wordbies", "word-strike.toTarget"],
    );
  });

  it("chooses every game when none named is known", () => {
    assert.deepEqual(readChosen({ games: "nope" }, KEYS), KEYS);
  });
});

describe("chipHref", () => {
  it("turns a chosen game off", () => {
    assert.equal(
      chipHref("w-12", "30d", KEYS, KEYS, "wordbies"),
      "/wordbook/words/w-12?games=matching-pairs.toBase%2Cword-strike.toTarget",
    );
  });

  it("turns a game back on, back to the plain URL when all are on", () => {
    assert.equal(
      chipHref(
        "w-12",
        "all",
        ["wordbies", "word-strike.toTarget"],
        KEYS,
        "matching-pairs.toBase",
      ),
      "/wordbook/words/w-12?range=all",
    );
  });

  it("has no link for the last game on", () => {
    assert.equal(chipHref("w-12", "30d", ["wordbies"], KEYS, "wordbies"), null);
  });
});

describe("readItemId", () => {
  it("reads the item id the route hands over percent-encoded, and its own link writes", () => {
    assert.equal(
      readItemId("el-compa%C3%B1ero.partner"),
      "el-compañero.partner",
    );
    assert.equal(readItemId("la-ventana.window"), "la-ventana.window");
  });

  it("reads no item from a broken encoding", () => {
    assert.equal(readItemId("bad%E0%A4%A"), null);
  });
});
