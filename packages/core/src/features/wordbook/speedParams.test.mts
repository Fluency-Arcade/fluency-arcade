/**
 * Unit tests for the word stats page's switches as an address names them
 * (#647, #1049): the time range and the games chosen for the compare chart,
 * left out at their defaults.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { chipGames, gamesParam, readChosen, readRange } from "./speedParams.ts";

const KEYS = ["wordbies", "matching-pairs.toBase", "word-strike.toTarget"];

describe("readRange", () => {
  it("reads 7 DAYS and ALL TIME, and 30 DAYS when missing or unknown", () => {
    assert.deepEqual(
      [{ range: "7d" }, { range: "all" }, {}, { range: "1y" }].map(readRange),
      ["7d", "all", "30d", "30d"],
    );
  });
});

describe("readChosen", () => {
  it("chooses every game when the address names none", () => {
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

describe("chipGames", () => {
  it("turns a chosen game off", () => {
    assert.deepEqual(chipGames(KEYS, KEYS, "wordbies"), [
      "matching-pairs.toBase",
      "word-strike.toTarget",
    ]);
  });

  it("turns a game back on in the page's order", () => {
    assert.deepEqual(
      chipGames(
        ["wordbies", "word-strike.toTarget"],
        KEYS,
        "matching-pairs.toBase",
      ),
      KEYS,
    );
  });

  it("leaves the last game on", () => {
    assert.equal(chipGames(["wordbies"], KEYS, "wordbies"), null);
  });
});

describe("gamesParam", () => {
  it("names the chosen games, and nothing when every game is on", () => {
    assert.equal(
      gamesParam(["wordbies", "word-strike.toTarget"], KEYS),
      "wordbies,word-strike.toTarget",
    );
    assert.equal(gamesParam(KEYS, KEYS), undefined);
  });
});
