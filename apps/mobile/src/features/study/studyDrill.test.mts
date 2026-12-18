/**
 * Unit tests for a study deck's drill on the phone (#883): the practice
 * round STUDY opens on the deck's words, and Flashcards when a drill has
 * too few words it can ask.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadPack } from "@fluency-arcade/core/packs/index";

import { drillRoute } from "./studyDrill.ts";

const pack = await loadPack("es-en");
const ids = pack.words.filter((w) => w.retired !== true).map((w) => w.id);
const five = ids.slice(0, 5);

describe("drillRoute", () => {
  it("plays Word Strike on the dealt words in the study direction", () => {
    assert.deepEqual(drillRoute("word-strike", pack, five, "toBase"), {
      pathname: "/play/[minigame]",
      params: {
        minigame: "word-strike",
        practice: five.join(" "),
        direction: "toBase",
      },
    });
  });

  it("plays Multiple choice and Matching pairs with no direction", () => {
    for (const minigame of ["multiple-choice", "matching-pairs"] as const) {
      assert.deepEqual(drillRoute(minigame, pack, five, "toTarget"), {
        pathname: "/play/[minigame]",
        params: { minigame, practice: five.join(" ") },
      });
    }
  });

  it("opens nothing for Flashcards or a drill under 5 words", () => {
    assert.equal(drillRoute("flashcards", pack, five, "toBase"), null);
    assert.equal(
      drillRoute("word-strike", pack, five.slice(0, 4), "toBase"),
      null,
    );
  });
});
