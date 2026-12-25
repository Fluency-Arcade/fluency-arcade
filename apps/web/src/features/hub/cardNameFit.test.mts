/**
 * Unit tests for how much room a row of hub cards' names needs, so the
 * longest one sets one text size for all of them.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { cardNameFit } from "./cardNameFit.ts";

describe("a row of hub cards' names", () => {
  it("is measured by its longest name", () => {
    assert.deepEqual(
      cardNameFit(["STORY", "WORDBOOK"]),
      cardNameFit(["WORDBOOK"]),
    );
    assert.equal(cardNameFit(["STORY", "WORDBOOK"])["--name-chars"], 8);
  });

  it("gives a longer name more room, so its cards get smaller text", () => {
    assert.ok(
      cardNameFit(["VOKABELHEFT"])["--name-em"] >
        cardNameFit(["WORDBOOK"])["--name-em"],
    );
  });

  it("counts a Korean, Japanese or Chinese character as a full square", () => {
    assert.equal(cardNameFit(["単語帳"])["--name-em"], 3);
    assert.ok(cardNameFit(["ABC"])["--name-em"] < 3);
  });

  it("counts a letter pair by its code points, not its UTF-16 units", () => {
    assert.equal(cardNameFit(["𠮷"])["--name-chars"], 1);
  });

  it("takes the widest name, not the one with the most characters", () => {
    assert.equal(cardNameFit(["ARCADE", "アーケード"])["--name-em"], 5);
  });

  it("needs no room for no names", () => {
    assert.deepEqual(cardNameFit([]), { "--name-chars": 0, "--name-em": 0 });
  });
});
