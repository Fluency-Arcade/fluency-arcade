/**
 * Unit tests for reading the settings the device remembers: the chosen
 * language pack, the difficulty, Word Strike's direction, Typing race's
 * and Listening's text, the sound button and story mode's difficulty.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parseSettings } from "./storedSettings.ts";

/** Nothing stored: a first launch. */
const NONE = {
  packId: null,
  difficulty: null,
  direction: null,
  raceText: null,
  listeningText: null,
  sound: null,
  storyDifficulty: null,
};

describe("parseSettings", () => {
  it("has no language, Normal, base to target and WORDS on a first launch", () => {
    assert.deepEqual(parseSettings(NONE), {
      packId: null,
      difficulty: "normal",
      direction: "toTarget",
      raceText: "words",
      listeningText: "words",
      sound: "on",
      storyDifficulty: "easy",
    });
  });

  it("keeps every remembered setting", () => {
    const stored = {
      packId: "es-en",
      difficulty: "hard",
      direction: "toBase",
      raceText: "words",
      listeningText: "sentences",
      sound: "off",
      storyDifficulty: "hard",
    };

    assert.deepEqual(parseSettings(stored), stored);
  });

  it("falls back to base to target and WORDS for values it doesn't know", () => {
    const { direction, raceText, listeningText } = parseSettings({
      ...NONE,
      direction: "sideways",
      raceText: "poems",
      listeningText: "songs",
    });

    assert.equal(direction, "toTarget");
    assert.equal(raceText, "words");
    assert.equal(listeningText, "words");
  });

  it("asks for the language again when the remembered one is unknown or can't be chosen", () => {
    assert.equal(parseSettings({ ...NONE, packId: "xx-en" }).packId, null);
    // A hidden pack (ADR 0023).
    assert.equal(parseSettings({ ...NONE, packId: "en-ko" }).packId, null);
  });

  it("falls back to Normal for a difficulty it doesn't know", () => {
    assert.equal(
      parseSettings({ ...NONE, difficulty: "brutal" }).difficulty,
      "normal",
    );
  });

  it("falls back to Easy for a story difficulty it doesn't know", () => {
    assert.equal(
      parseSettings({ ...NONE, storyDifficulty: "normal" }).storyDifficulty,
      "easy",
    );
  });

  it("keeps sound on for a value it doesn't know", () => {
    assert.equal(parseSettings({ ...NONE, sound: "loud" }).sound, "on");
  });
});
