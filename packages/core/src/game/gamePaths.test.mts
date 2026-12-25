/**
 * Unit tests for each game's address (#894): one `/arcade/<slug>` per game,
 * the slug from its English name, and back from a slug to the game's id.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  LETTER_SOUP_ID,
  RED_PEN_ID,
  ROAD_SIGNS_ID,
  WORDBIES_ID,
} from "../config/game.ts";
import { en } from "../i18n/en.ts";
import { GAME_SLUGS, gameHref, gameOfSlug } from "./gamePaths.ts";
import { MINIGAME_PROMPT_KINDS } from "./minigames/shared/ids.ts";
import { isMinigameId } from "./modeName.ts";

describe("gameHref", () => {
  it("opens the arcade games at their English names", () => {
    assert.equal(gameHref("wordbies"), "/arcade/wordbies");
    assert.equal(gameHref("listening"), "/arcade/dance-off");
    assert.equal(gameHref("typing-race"), "/arcade/avalanche-run");
    assert.equal(gameHref("numbers"), "/arcade/ticket-office");
    assert.equal(gameHref("letter-soup"), "/arcade/letter-soup");
    assert.equal(gameHref("red-pen"), "/arcade/red-pen");
    assert.equal(gameHref("road-signs"), "/arcade/road-signs");
  });

  it("opens a practice minigame at its name too", () => {
    assert.equal(gameHref("gap-guard"), "/arcade/gap-guard");
    assert.equal(gameHref("multiple-choice"), "/arcade/multiple-choice");
  });
});

describe("GAME_SLUGS", () => {
  it("has a slug for Wordbies, Letter soup, Red pen, Road signs and every minigame", () => {
    assert.deepEqual(
      Object.keys(GAME_SLUGS).sort(),
      [
        WORDBIES_ID,
        LETTER_SOUP_ID,
        RED_PEN_ID,
        ROAD_SIGNS_ID,
        ...Object.keys(MINIGAME_PROMPT_KINDS),
      ].sort(),
    );
  });

  it("slugs each minigame from its English name", () => {
    for (const id of Object.keys(en.modes).filter(isMinigameId)) {
      const slug = en.modes[id].toLowerCase().replaceAll(" ", "-");

      assert.equal(GAME_SLUGS[id], slug);
    }
  });

  it("gives every game its own slug", () => {
    const slugs = Object.values(GAME_SLUGS);

    assert.equal(new Set(slugs).size, slugs.length);
  });
});

describe("gameOfSlug", () => {
  it("finds the game a slug names", () => {
    assert.equal(gameOfSlug("dance-off"), "listening");
    assert.equal(gameOfSlug("wordbies"), "wordbies");
  });

  it("finds none for an unknown slug or a game's id", () => {
    assert.equal(gameOfSlug("nope"), undefined);
    assert.equal(gameOfSlug("listening"), undefined);
  });
});
