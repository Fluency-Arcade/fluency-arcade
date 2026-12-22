/**
 * Unit tests for which packs' NOT YET opens the app's script lesson (#1046).
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { getPackShell } from "@fluency-arcade/core/packs/index";

import { loadScriptLesson, opensScriptLesson } from "./lessonPacks.ts";

const opens = (id: string) => opensScriptLesson(getPackShell(id));

describe("opensScriptLesson", () => {
  it("opens the Hangul lesson", () => {
    assert.equal(opens("ko-en"), true);
  });

  it("opens the hiragana lesson (#1052)", () => {
    assert.equal(opens("ja-en"), true);
  });

  it("opens none for a pack with no lesson", () => {
    assert.equal(opens("es-en"), false);
  });

  it("opens the Chinese lesson (#1053)", () => {
    assert.equal(opens("zh-en"), true);
  });
});

describe("loadScriptLesson", () => {
  it("loads Chinese's characters, its four tones and a syllable of each tone to drill", async () => {
    const { letters, tones, syllables } = await loadScriptLesson("zh-en");

    assert.equal(letters.length, 100);
    assert.deepEqual(
      tones.map((t) => t.syllable),
      ["mā", "má", "mǎ", "mà"],
    );
    assert.deepEqual(
      [...new Set(syllables.map((s) => s.tone))].sort(),
      [1, 2, 3, 4],
    );
  });

  it("loads no tones and nothing to drill for a lesson without them", async () => {
    const { letters, tones, syllables } = await loadScriptLesson("ko-en");

    assert.ok(letters.length > 0);
    assert.deepEqual(tones, []);
    assert.deepEqual(syllables, []);
  });
});
