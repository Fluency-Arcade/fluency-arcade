/**
 * Unit tests for Wordbies' language chip (#1252, #1253): the language a
 * direction is answered in, by its name in capitals, in every course.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { listPacks, loadPack } from "../../packs/index.ts";
import { answerName, LANGUAGE_STEPS } from "./answerLanguage.ts";

describe("answerName", () => {
  it("names the target language toTarget and the base language toBase, in capitals", async () => {
    const ko = await loadPack("ko-en");

    assert.equal(answerName(ko, "toTarget"), "KOREAN");
    assert.equal(answerName(ko, "toBase"), "ENGLISH");
  });

  it("gives two different names in every course, so the chip's two steps tell apart", async () => {
    for (const meta of listPacks()) {
      const pack = await loadPack(meta.id);
      const names = LANGUAGE_STEPS.map((d) => answerName(pack, d));

      assert.notEqual(names[0], names[1], meta.id);
    }
  });
});

describe("LANGUAGE_STEPS", () => {
  it("answers in the base language first, then the target", () => {
    assert.deepEqual(LANGUAGE_STEPS, ["toBase", "toTarget"]);
  });
});
