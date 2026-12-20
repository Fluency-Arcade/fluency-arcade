/**
 * Unit tests for the short line under DECK's value (#1090): LAST GAME's
 * line names its game only when a game over's link does, since the
 * tables keep a Wordbies or daily run under another minigame's id.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { en, type InterfaceText } from "@fluency-arcade/core/i18n/en";
import { createTranslator } from "next-intl";

import { deckLine } from "./deckLine.ts";

const messages: InterfaceText = en;
const t = createTranslator({ locale: "en", messages });

const deck = (words: number) => ({ words, sentences: {}, first: {} });

describe("deckLine", () => {
  it("says what a deck holds", () => {
    assert.equal(deckLine(t, "due", deck(3), null, true), "due now");
    assert.equal(deckLine(t, "new", deck(3), null, true), "never played");
  });

  it("doesn't name LAST GAME's game, which may be kept under another's id", () => {
    assert.equal(
      deckLine(t, "missed", deck(3), null, true),
      "missed in your last game",
    );
  });

  it("names the game a game over's link names", () => {
    const linked = {
      set: "missed" as const,
      name: "Missed in Wordbies",
      deck: deck(3),
      href: "/study?missed=a.b&from=wordbies" as const,
      itemIds: ["a.b"],
    };

    assert.equal(
      deckLine(t, "missed", deck(3), linked, true),
      "Missed in Wordbies",
    );
  });

  it("says when there is no game yet, or the last missed nothing", () => {
    assert.equal(
      deckLine(t, "missed", deck(0), null, false),
      "Play a game first",
    );
    assert.equal(
      deckLine(t, "missed", deck(0), null, true),
      "Nothing missed last game",
    );
  });
});
