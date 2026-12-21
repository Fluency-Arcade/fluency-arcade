/**
 * Unit tests for the ARCADE list's cards (#823): where each opens, their
 * names and lines, and when and how a card shows an account's best.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { Translator } from "../../game/minigames/minigameName.ts";
import { arcadeRoute, bestPlate, cardText } from "./arcadeCards.ts";

/** A translator that writes the key, and its values after it. */
const t = ((key: string, values?: object) =>
  values ? `${key} ${JSON.stringify(values)}` : key) as Translator;

describe("arcadeRoute", () => {
  it("opens a Wordbies run, or the minigame's ready screen", () => {
    assert.equal(arcadeRoute("wordbies"), "/wordbies");
    assert.equal(arcadeRoute("typing-race"), "/play/typing-race");
    assert.equal(arcadeRoute("listening"), "/play/listening");
    assert.equal(arcadeRoute("numbers"), "/play/numbers");
  });
});

describe("cardText", () => {
  it("names Listening's card Dance-off, with the web's line (#1118)", () => {
    assert.deepEqual(cardText(t, "listening", "Korean"), [
      "modes.listening",
      "arcadePage.lines.listening",
    ]);
  });

  it("keeps the web's names and lines for Wordbies and Ticket office", () => {
    assert.deepEqual(cardText(t, "wordbies", "Korean"), [
      "wordbies.name",
      "arcadePage.lines.wordbies",
    ]);
    assert.deepEqual(cardText(t, "numbers", "Korean"), [
      "modes.numbers",
      "arcadePage.lines.numbers",
    ]);
  });

  it("keeps the app's own plain Typing race", () => {
    assert.deepEqual(cardText(t, "typing-race", "Korean"), [
      "race.appName",
      'minigameInfo.typing-race.description {"language":"Korean"}',
    ]);
  });
});

describe("bestPlate", () => {
  it("shows no plate before the best loads, or for a guest", () => {
    assert.equal(bestPlate("wordbies", undefined), null);
  });

  it("shows a best score as four digits", () => {
    assert.deepEqual(bestPlate("wordbies", 140), {
      score: "0140",
      wpm: false,
    });
    assert.deepEqual(bestPlate("listening", 0), { score: "0000", wpm: false });
    assert.deepEqual(bestPlate("numbers", 480), { score: "0480", wpm: false });
  });

  it("shows Typing race's best as its words per minute", () => {
    assert.deepEqual(bestPlate("typing-race", 48), { score: "48", wpm: true });
  });
});
