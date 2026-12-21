/**
 * Unit tests for the app's minigames: which an ARCADE card can open (all
 * four, Listening and Ticket office only where the device can say the
 * language), and that
 * the practice games stay playable from the Wordbook and the daily.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadPack } from "@fluency-arcade/core/packs/index";

import {
  arcadeCardOff,
  MINIGAME_RULES,
  minigamesFor,
} from "./mobileMinigames.ts";

const pack = await loadPack("es-en");

describe("arcadeCardOff", () => {
  it("lights every card where the device speaks the language", () => {
    for (const game of [
      "wordbies",
      "typing-race",
      "listening",
      "numbers",
    ] as const) {
      assert.equal(arcadeCardOff(game, pack, true), false, game);
    }
  });

  it("dims Listening and Ticket office without a voice for the language", () => {
    assert.equal(arcadeCardOff("listening", pack, false), true);
    assert.equal(arcadeCardOff("numbers", pack, false), true);
    assert.equal(arcadeCardOff("typing-race", pack, false), false);
  });

  it("dims a game the pack has no content for", () => {
    const empty = { ...pack, words: [], gaps: [] };

    assert.equal(arcadeCardOff("typing-race", empty, true), true);
  });
});

describe("minigamesFor", () => {
  it("still plays the practice games, for the Wordbook and the daily", () => {
    assert.deepEqual(minigamesFor(pack, true), [
      "word-strike",
      "gap-guard",
      "multiple-choice",
      "sentence-building",
      "matching-pairs",
      "typing-race",
      "listening",
      "numbers",
    ]);
  });

  it("plays neither spoken game without a voice for the language", () => {
    const games = minigamesFor(pack, false);

    assert.equal(games.includes("listening"), false);
    assert.equal(games.includes("numbers"), false);
  });
});

describe("Listening's rounds", () => {
  const opts = {
    direction: "toTarget",
    difficulty: "normal",
  } as const;

  it("deals a heard word to type back, with no options, under base to target", () => {
    const round = MINIGAME_RULES.listening.startDraw(pack, opts).next();

    assert.equal(round.options, undefined);
    assert.equal(round.promptKind, "toTarget");
    assert.equal(round.ignores, "unheard");
    assert.ok(round.accepted.includes(round.prompt.text));
  });

  it("deals a heard sentence to type back with SENTENCES", () => {
    const round = MINIGAME_RULES.listening
      .startDraw(pack, { ...opts, text: "sentences" })
      .next();

    assert.equal(round.options, undefined);
    assert.equal(round.promptKind, "gap");
    assert.equal(round.ignores, "unheard");
  });
});
