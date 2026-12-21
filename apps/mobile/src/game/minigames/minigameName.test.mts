/**
 * Unit tests for a minigame's name in the app: the web's, except Typing
 * race, which the app still plays plain.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { minigameName, type Translator } from "./minigameName.ts";

const t = ((key: string) => key) as Translator;

describe("minigameName", () => {
  it("names Listening Dance-off, as the web does (#1118)", () => {
    assert.equal(minigameName(t, "listening"), "modes.listening");
  });

  it("names Typing race the app's own way", () => {
    assert.equal(minigameName(t, "typing-race"), "race.appName");
  });

  it("names the other minigames as the web does", () => {
    assert.equal(minigameName(t, "word-strike"), "modes.word-strike");
    assert.equal(minigameName(t, "numbers"), "modes.numbers");
  });
});
