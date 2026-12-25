/**
 * Unit tests for the ARCADE page's games and each game's own settings
 * (#823): their keys, following the shared value until a game has its
 * own, stepping a chip, an account's best per game, and a spoken game's
 * card dimmed when no voice speaks the language, and the minigames a pack
 * can deal.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { DIFFICULTIES, SETTING_KEYS } from "../../config/game.ts";
import { loadPack } from "../../packs/index.ts";
import {
  ARCADE_GAMES,
  arcadeBest,
  arcadeMinigamesDealt,
  gameSettingKey,
  isSpoken,
  nextStep,
  ownOrShared,
  voiceless,
} from "./arcadeGames.ts";

describe("ARCADE_GAMES", () => {
  it("lists the seven games in the ARCADE page's order", () => {
    assert.deepEqual(ARCADE_GAMES, [
      "wordbies",
      "typing-race",
      "listening",
      "numbers",
      "letter-soup",
      "red-pen",
      "road-signs",
    ]);
  });
});

describe("gameSettingKey", () => {
  it("keeps each game's value under its own key, beside the shared one", () => {
    assert.equal(
      gameSettingKey(SETTING_KEYS.difficulty, "listening"),
      "word-duel:difficulty:listening",
    );
    assert.notEqual(
      gameSettingKey(SETTING_KEYS.difficulty, "wordbies"),
      gameSettingKey(SETTING_KEYS.difficulty, "typing-race"),
    );
  });
});

describe("ownOrShared", () => {
  it("is the game's own value once it has one", () => {
    assert.equal(ownOrShared("hard", DIFFICULTIES, "easy"), "hard");
  });

  it("follows the shared value until the game has its own", () => {
    assert.equal(ownOrShared(null, DIFFICULTIES, "easy"), "easy");
  });

  it("follows the shared value when the stored one isn't allowed", () => {
    assert.equal(ownOrShared("expert", DIFFICULTIES, "normal"), "normal");
  });
});

describe("nextStep", () => {
  it("steps to the next value", () => {
    assert.equal(nextStep(DIFFICULTIES, "easy"), "normal");
  });

  it("goes round from the last value to the first", () => {
    assert.equal(nextStep(DIFFICULTIES, "hard"), "easy");
  });

  it("works for numbers too", () => {
    assert.equal(nextStep([0, 25, 50] as const, 25), 50);
  });
});

describe("arcadeBest", () => {
  it("is the account's best in that game", () => {
    assert.equal(arcadeBest({ numbers: 230, wordbies: 140 }, "numbers"), 230);
  });

  it("is 0 before the game's first run", () => {
    assert.equal(arcadeBest({ wordbies: 140 }, "listening"), 0);
  });
});

const voice = (lang: string) => ({ lang, localService: true, name: lang });

describe("isSpoken", () => {
  it("is true for the games whose prompts are said aloud", () => {
    assert.deepEqual(ARCADE_GAMES.filter(isSpoken), ["listening", "numbers"]);
  });
});

describe("voiceless", () => {
  it("dims Dance-off and Ticket office with no voice for the language", () => {
    const voices = [voice("en-GB")];

    assert.equal(voiceless("listening", voices, "ko"), true);
    assert.equal(voiceless("numbers", voices, "ko"), true);
  });

  it("never dims a game that says nothing", () => {
    assert.equal(voiceless("wordbies", [], "ko"), false);
    assert.equal(voiceless("typing-race", [], "ko"), false);
  });

  it("keeps a spoken game lit when a voice speaks the language", () => {
    assert.equal(voiceless("listening", [voice("ko-KR")], "ko"), false);
  });

  it("keeps it lit while the voices aren't known yet", () => {
    assert.equal(voiceless("numbers", null, "ko"), false);
  });
});

describe("arcadeMinigamesDealt", () => {
  it("lists the ARCADE minigames, in its order, without Wordbies", async () => {
    const pack = await loadPack("es-en");

    assert.deepEqual(arcadeMinigamesDealt(pack), [
      "typing-race",
      "listening",
      "numbers",
    ]);
  });

  it("leaves out the games that ask words for a pack without any", async () => {
    const pack = { ...(await loadPack("es-en")), words: [] };

    assert.deepEqual(arcadeMinigamesDealt(pack), ["numbers"]);
  });
});
