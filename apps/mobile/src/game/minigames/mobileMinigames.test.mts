/**
 * Unit tests for which minigames get a card in the Single player list: only
 * the real games, Typing race and Listening, and Listening only where the
 * device can say the language. The practice games stay playable from the
 * Wordbook and the daily, so the app still plays them.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadPack } from "@fluency-arcade/core/packs/index";

import {
  minigamesFor,
  phonePromptKinds,
  singlePlayerGamesFor,
} from "./mobileMinigames.ts";

const pack = await loadPack("es-en");

describe("singlePlayerGamesFor", () => {
  it("lists Typing race, then Listening, where the device speaks the language", () => {
    assert.deepEqual(singlePlayerGamesFor(pack, true), [
      "typing-race",
      "listening",
    ]);
  });

  it("leaves Listening out without a voice for the language", () => {
    assert.deepEqual(singlePlayerGamesFor(pack, false), ["typing-race"]);
  });

  it("leaves out a game the pack has no content for", () => {
    assert.deepEqual(
      singlePlayerGamesFor({ ...pack, words: [], gaps: [] }, true),
      [],
    );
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
    ]);
  });
});

describe("phonePromptKinds", () => {
  it("reads Listening's words under target to base, the kind the phone's picked rounds count under", () => {
    assert.deepEqual(phonePromptKinds("listening", "toTarget", "words"), [
      "toBase",
    ]);
  });

  it("reads every other duel's kinds as the web does", () => {
    assert.deepEqual(phonePromptKinds("listening", "toTarget", "sentences"), [
      "gap",
    ]);
    assert.deepEqual(phonePromptKinds("word-strike", "toBase", "words"), [
      "toBase",
    ]);
  });
});
