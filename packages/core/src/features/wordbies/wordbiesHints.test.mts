/**
 * Unit tests for the letters a Wordbie's tag fills in as it nears Stik: none
 * for the first half of its walk, then one at a time, evenly, never the
 * whole word.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { Round } from "../../game/types.ts";
import type { Wordbie } from "./wordbies.ts";
import {
  heldTag,
  hintAnswer,
  hintAt,
  hintLetters,
  knockoutPoints,
  letterCount,
  maskedAnswer,
  nextHintAt,
} from "./wordbiesHints.ts";

/** A Wordbie carrying `answer`, setting off at 0 ms on a 10 s walk. */
const wordbie = (answer: string): Wordbie => {
  const round: Round = {
    itemId: answer,
    promptId: answer,
    promptKind: "toTarget",
    tier: 1,
    prompt: { text: "prompt", lang: "en", dir: "ltr" },
    accepted: [answer],
    reveal: { text: answer, lang: "ko", dir: "ltr" },
    answerLang: { code: "ko", dir: "ltr", script: "hangul", name: "Korean" },
  };

  return {
    id: 1,
    round,
    spawnAt: 0,
    walkMs: 10_000,
    tagLevel: 0,
    showsAnswer: true,
    fillsIn: true,
  };
};

describe("hintLetters", () => {
  it("shows no letter for the first half of the walk", () => {
    assert.equal(hintLetters(wordbie("apple"), 0), 0);
    assert.equal(hintLetters(wordbie("apple"), 4_999), 0);
  });

  it("shows the first letter at half the walk", () => {
    assert.equal(hintLetters(wordbie("apple"), 5_000), 1);
  });

  it("fills the rest in evenly, the last still hidden at Stik", () => {
    // Five letters: four show, one every 1.25 s from half the walk.
    const w = wordbie("apple");

    assert.deepEqual(
      [6_249, 6_250, 7_500, 8_750, 9_999, 10_000].map((at) =>
        hintLetters(w, at),
      ),
      [1, 2, 3, 4, 4, 4],
    );
  });

  it("never shows the whole word, even past Stik", () => {
    assert.equal(hintLetters(wordbie("cat"), 20_000), 2);
  });

  it("never shows a letter of a one-letter answer", () => {
    assert.equal(hintLetters(wordbie("a"), 9_999), 0);
  });

  it("counts a Hangul syllable block as one letter", () => {
    // 사과: two letters, so only the first ever shows.
    assert.equal(hintLetters(wordbie("사과"), 9_999), 1);
  });

  it("counts letters only, not spaces or punctuation", () => {
    // "a b!": two letters.
    assert.equal(hintLetters(wordbie("a b!"), 9_999), 1);
  });

  it("times the letters over the answer without its bracket", () => {
    // "to lose (a game)" fills in as "to lose": six letters, five show, one
    // every 1 s from half the walk.
    const w = wordbie("to lose (a game)");

    assert.deepEqual(
      [4_999, 5_000, 5_999, 6_000, 9_000, 9_999, 20_000].map((at) =>
        hintLetters(w, at),
      ),
      [0, 1, 1, 2, 5, 5, 5],
    );
  });
});

describe("a word with several answers", () => {
  // As a toBase round reveals it: the item's first meanings, joined.
  const several = wordbie("grandmother (my own) / grandmother / grandma");

  it("hints the first answer only, without its bracket", () => {
    assert.equal(hintAnswer(several.round), "grandmother");
    assert.equal(hintAt(several, 5_000), "g__________");
    assert.equal(hintAt(several, 9_999), "grandmothe_");
  });

  it("counts its letters from that answer", () => {
    // Eleven letters: ten show, one every 0.5 s from half the walk.
    assert.equal(hintLetters(several, 5_499), 1);
    assert.equal(hintLetters(several, 5_500), 2);
    assert.equal(hintLetters(several, 20_000), 10);
    assert.equal(nextHintAt(several, 5_000), 5_500);
  });

  it("still lists every answer on the tag after a miss", () => {
    assert.equal(
      heldTag(several).text,
      "grandmother (my own) / grandmother / grandma",
    );
  });
});

describe("a word whose first answer is one letter", () => {
  // A one-letter answer has no letter a tag could show and still hide one.
  const kanji = wordbie("水 / みず");

  it("hints the first answer with two or more letters", () => {
    assert.equal(hintAnswer(kanji.round), "みず");
    assert.equal(hintLetters(kanji, 4_999), 0);
    assert.equal(hintAt(kanji, 5_000), "み_");
    assert.equal(hintAt(kanji, 20_000), "み_");
    assert.equal(nextHintAt(kanji, 0), 5_000);
    assert.equal(nextHintAt(kanji, 5_000), Infinity);
  });

  it("skips a one-letter answer with a bracket too", () => {
    assert.equal(hintAnswer(wordbie("I (formal) / me / myself").round), "me");
  });

  it("shows no letter of a single one-letter answer", () => {
    const one = wordbie("水");

    assert.equal(hintAnswer(one.round), "水");
    assert.equal(hintLetters(one, 20_000), 0);
    assert.equal(hintAt(one, 20_000), null);
    assert.equal(nextHintAt(one, 0), Infinity);
  });

  it("shows no letter when every answer is one letter", () => {
    const all = wordbie("我 / 俺 / 僕");

    assert.equal(hintAnswer(all.round), "我");
    assert.equal(hintLetters(all, 20_000), 0);
    assert.equal(hintAt(all, 20_000), null);
    assert.equal(nextHintAt(all, 0), Infinity);
  });
});

describe("hintAt", () => {
  it("is null before the first letter shows", () => {
    assert.equal(hintAt(wordbie("apple"), 4_999), null);
  });

  it("draws a `_` for each letter still hidden", () => {
    assert.equal(hintAt(wordbie("apple"), 7_500), "app__");
  });
});

describe("nextHintAt", () => {
  it("steps over the answer without its bracket", () => {
    const w = wordbie("to lose (a game)");

    assert.equal(nextHintAt(w, 0), 5_000);
    assert.equal(nextHintAt(w, 5_000), 6_000);
    assert.equal(nextHintAt(w, 9_000), Infinity);
  });
});

describe("letterCount", () => {
  it("counts the letters a tag can hide, by grapheme, not spaces or punctuation", () => {
    assert.equal(letterCount("ice cream!"), 8);
    assert.equal(letterCount("물"), 1);
    assert.equal(letterCount("e\u0301te\u0301"), 3);
  });

  it("leaves out a meaning's bracket", () => {
    assert.equal(letterCount("to lose (a game)"), 6);
  });
});

describe("maskedAnswer", () => {
  it("draws each letter not yet shown as _", () => {
    assert.equal(maskedAnswer("apple", 0), "_____");
    assert.equal(maskedAnswer("apple", 2), "ap___");
  });

  it("always shows spaces and punctuation", () => {
    assert.equal(maskedAnswer("ice cream!", 1), "i__ _____!");
  });

  it("masks by grapheme", () => {
    assert.equal(maskedAnswer("사과나무", 1), "사___");
    assert.equal(maskedAnswer("café", 3), "caf_");
  });

  it("leaves out a meaning's bracket", () => {
    assert.equal(maskedAnswer("to lose (a game)", 3), "to l___");
    assert.equal(maskedAnswer("to lose (a game)", 0), "__ ____");
  });
});

describe("knockoutPoints", () => {
  it("scores 1 before any letter shows", () => {
    assert.equal(knockoutPoints(wordbie("apple"), 4_999), 1);
  });

  it("scores 0 once a letter shows", () => {
    assert.equal(knockoutPoints(wordbie("apple"), 5_000), 0);
  });
});

describe("heldTag", () => {
  it("shows a knocked-out or arrived Wordbie's answer", () => {
    assert.equal(heldTag(wordbie("night")).text, "night");
  });

  it("keeps a meaning's bracket in the full answer", () => {
    assert.equal(heldTag(wordbie("to lose (a game)")).text, "to lose (a game)");
  });

  it("shows only its prompt when its tag doesn't show the answer (PICK, #977)", () => {
    assert.equal(
      heldTag({ ...wordbie("night"), showsAnswer: false }).text,
      "prompt",
    );
  });
});
