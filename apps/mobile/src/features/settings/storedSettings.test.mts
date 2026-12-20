/**
 * Unit tests for reading the settings the device remembers: the chosen
 * language pack, the difficulty (shared and each arcade game's own), Word
 * Strike's direction, Typing race's
 * and Listening's text, the sound button and story mode's difficulty.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { difficultyOf, parseSettings, storedTopic } from "./storedSettings.ts";

/** Nothing stored: a first launch. */
const NONE = {
  packId: null,
  difficulty: null,
  direction: null,
  studyDirection: null,
  raceText: null,
  listeningText: null,
  sound: null,
  storyDifficulty: null,
  levelCheck: null,
  levelNudges: null,
  ownDifficulty: {
    wordbies: null,
    "typing-race": null,
    listening: null,
    numbers: null,
  },
  topic: { wordbies: null, "typing-race": null, listening: null },
  sentenceTopic: { "typing-race": null, listening: null },
  studyExercise: {
    due: null,
    new: null,
    trouble: null,
    learning: null,
    justMet: null,
    solid: null,
    scene: null,
    missed: null,
  },
};

describe("parseSettings", () => {
  it("has no language, Normal, base to target and WORDS on a first launch", () => {
    assert.deepEqual(parseSettings(NONE), {
      packId: null,
      difficulty: "normal",
      direction: "toTarget",
      studyDirection: "toBase",
      raceText: "words",
      listeningText: "words",
      sound: "on",
      storyDifficulty: "easy",
      levelCheck: null,
      levelNudges: 0,
      ownDifficulty: {},
      topic: { wordbies: "all", "typing-race": "all", listening: "all" },
      sentenceTopic: { "typing-race": "all", listening: "all" },
      studyExercise: {
        due: "flashcards",
        new: "flashcards",
        trouble: "flashcards",
        learning: "flashcards",
        justMet: "flashcards",
        solid: "flashcards",
        scene: "flashcards",
        missed: "flashcards",
      },
    });
  });

  it("keeps every remembered setting", () => {
    const stored = {
      levelCheck: "done",
      packId: "es-en",
      difficulty: "hard",
      direction: "toBase",
      studyDirection: "toTarget",
      raceText: "words",
      listeningText: "sentences",
      sound: "off",
      storyDifficulty: "hard",
      ownDifficulty: { wordbies: "easy", "typing-race": "hard" },
      topic: { wordbies: "body", "typing-race": "food", listening: "all" },
      sentenceTopic: { "typing-race": "travel", listening: "all" },
      studyExercise: {
        due: "word-strike",
        new: "matching-pairs",
        trouble: "word-strike",
        learning: "multiple-choice",
        justMet: "multiple-choice",
        solid: "multiple-choice",
        scene: "multiple-choice",
        missed: "matching-pairs",
      },
    };

    assert.deepEqual(
      parseSettings({
        ...stored,
        levelNudges: "3",
        ownDifficulty: {
          ...stored.ownDifficulty,
          listening: null,
          numbers: null,
        },
      }),
      { ...stored, levelNudges: 3 },
    );
  });

  it("falls back to base to target and WORDS for values it doesn't know", () => {
    const { direction, studyDirection, raceText, listeningText } =
      parseSettings({
        ...NONE,
        direction: "sideways",
        studyDirection: "up",
        raceText: "poems",
        listeningText: "songs",
      });

    assert.equal(direction, "toTarget");
    assert.equal(studyDirection, "toBase");
    assert.equal(raceText, "words");
    assert.equal(listeningText, "words");
  });

  it("asks for the language again when the remembered one is unknown or can't be chosen", () => {
    assert.equal(parseSettings({ ...NONE, packId: "xx-en" }).packId, null);
    // A course for Korean speakers: the app is in English until #1060.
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

  it("hasn't had the level check for a value it doesn't know", () => {
    assert.equal(
      parseSettings({ ...NONE, levelCheck: "yes" }).levelCheck,
      null,
    );
  });

  it("has no game over nudges left for a count it doesn't know", () => {
    for (const levelNudges of ["6", "-1", "2.5", "two", ""]) {
      assert.equal(parseSettings({ ...NONE, levelNudges }).levelNudges, 0);
    }

    assert.equal(parseSettings({ ...NONE, levelNudges: "5" }).levelNudges, 5);
  });

  it("leaves out a game's own difficulty it doesn't know, so the game plays the shared one", () => {
    assert.deepEqual(
      parseSettings({
        ...NONE,
        ownDifficulty: { ...NONE.ownDifficulty, listening: "brutal" },
      }).ownDifficulty,
      {},
    );
  });

  it("plays ALL for a game's topic it doesn't know", () => {
    assert.deepEqual(
      parseSettings({
        ...NONE,
        topic: { wordbies: "dragons", "typing-race": "", listening: "travel" },
      }).topic,
      { wordbies: "all", "typing-race": "all", listening: "travel" },
    );
  });

  it("plays ALL for a SENTENCES topic it doesn't know, a grammar point's id among them", () => {
    assert.deepEqual(
      parseSettings({
        ...NONE,
        sentenceTopic: { "typing-race": "dragons", listening: "ko-g-eun-neun" },
      }).sentenceTopic,
      { "typing-race": "all", listening: "all" },
    );
  });

  it("studies a deck as Flashcards for an exercise the app doesn't have", () => {
    // Gap Guard is a web study exercise the app doesn't offer yet (#882).
    assert.deepEqual(
      parseSettings({
        ...NONE,
        studyExercise: {
          due: "gap-guard",
          new: "juggling",
          trouble: null,
          learning: "gap-guard",
          justMet: "gap-guard",
          solid: "gap-guard",
          scene: null,
          missed: "gap-guard",
        },
      }).studyExercise,
      {
        due: "flashcards",
        new: "flashcards",
        trouble: "flashcards",
        learning: "flashcards",
        justMet: "flashcards",
        solid: "flashcards",
        scene: "flashcards",
        missed: "flashcards",
      },
    );
  });
});

describe("difficultyOf", () => {
  const settings = {
    ...parseSettings(NONE),
    difficulty: "hard" as const,
    ownDifficulty: { wordbies: "easy" as const },
  };

  it("is a game's own difficulty once the player has set it there", () => {
    assert.equal(difficultyOf(settings, "wordbies"), "easy");
  });

  it("is the shared difficulty until then", () => {
    assert.equal(difficultyOf(settings, "listening"), "hard");
  });
});

describe("storedTopic", () => {
  const settings = {
    topic: { wordbies: "body", "typing-race": "food", listening: "town" },
    sentenceTopic: { "typing-race": "travel", listening: "all" },
  } as const;

  it("reads the WORDS topic with WORDS", () => {
    assert.equal(storedTopic(settings, "typing-race", "words"), "food");
    assert.equal(storedTopic(settings, "listening", "words"), "town");
  });

  it("reads the SENTENCES topic, kept apart, with SENTENCES", () => {
    assert.equal(storedTopic(settings, "typing-race", "sentences"), "travel");
    assert.equal(storedTopic(settings, "listening", "sentences"), "all");
  });

  it("reads Wordbies' one topic, as it plays only words", () => {
    assert.equal(storedTopic(settings, "wordbies", "sentences"), "body");
  });
});
