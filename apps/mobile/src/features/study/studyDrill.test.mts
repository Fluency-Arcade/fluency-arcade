/**
 * Unit tests for a study deck's drill on the phone (#883, #1094): the
 * practice round START opens on the deck's words (a sentence drill's on
 * those with a sentence), and Flashcards when a drill has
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

  it("plays Gap Guard and Sentence building on the words with a sentence", () => {
    for (const minigame of ["gap-guard", "sentence-building"] as const) {
      const route = drillRoute(minigame, pack, ids, "toTarget");

      assert.ok(route);

      const practice = route.params.practice.split(" ");

      assert.equal(route.params.minigame, minigame);
      assert.ok(!("direction" in route.params));
      assert.ok(practice.length >= 5 && practice.length < ids.length);
      assert.ok(practice.every((id) => ids.includes(id)));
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
