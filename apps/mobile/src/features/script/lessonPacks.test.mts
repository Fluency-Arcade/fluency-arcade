/**
 * Unit tests for which packs' NOT YET opens the app's script lesson (#1046).
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { opensScriptLesson } from "./lessonPacks.ts";

describe("opensScriptLesson", () => {
  it("opens the lesson of a pack whose letters it teaches", () => {
    assert.equal(opensScriptLesson("ko-en"), true);
    assert.equal(opensScriptLesson("ja-en"), true);
  });

  it("opens none for a pack with no lesson", () => {
    assert.equal(opensScriptLesson("es-en"), false);
  });

  it("opens none for a lesson that teaches tones first, not in the app yet (#1053)", () => {
    assert.equal(opensScriptLesson("zh-en"), false);
  });
});
