/**
 * Unit tests for whether a device voice speaks the pack's language.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { speaksLanguage } from "./voices.ts";

const voice = (lang: string) => ({ lang });

describe("speaksLanguage", () => {
  it("matches the pack's language code to a voice's language tag", () => {
    const voices = [voice("en-US"), voice("es-ES")];

    assert.equal(speaksLanguage(voices, "es"), true);
    assert.equal(speaksLanguage(voices, "fr"), false);
  });

  it("takes any region of the language", () => {
    assert.equal(speaksLanguage([voice("zh-TW")], "zh-CN"), true);
  });

  it("reads underscores and any case", () => {
    assert.equal(speaksLanguage([voice("KO_kr")], "ko"), true);
  });

  it("never takes a language that only starts with the same letters", () => {
    assert.equal(speaksLanguage([voice("est-EE")], "es"), false);
  });

  it("is false with no voices", () => {
    assert.equal(speaksLanguage([], "ko"), false);
  });
});
