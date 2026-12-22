/**
 * Unit tests for which packs' NOT YET opens the app's script lesson (#1046).
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { getPackShell } from "@fluency-arcade/core/packs/index";

import { opensScriptLesson } from "./lessonPacks.ts";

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

  it("opens none for a script the app's lesson doesn't teach yet (#1053)", () => {
    assert.equal(opens("zh-en"), false);
  });
});
