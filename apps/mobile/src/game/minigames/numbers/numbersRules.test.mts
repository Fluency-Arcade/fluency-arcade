/**
 * Unit tests for Ticket office's rules in the app: a run deals four answers
 * of the round's kind with PICK (#1038) and none when typed.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadPack } from "@fluency-arcade/core/packs/index";

import { numbersRules } from "./numbersRules.ts";

const pack = await loadPack("es-en");

/** The first rounds of a run dealt with this ANSWER BY. */
const firstRounds = (answerBy: "type" | "pick") => {
  const draw = numbersRules.startDraw(pack, {
    direction: "toTarget",
    difficulty: "normal",
    answerBy,
  });

  return Array.from({ length: 12 }, () => draw.next());
};

describe("numbersRules", () => {
  it("deals four answers, the right one among them, with PICK", () => {
    for (const round of firstRounds("pick")) {
      assert.equal(round.options?.length, 4);
      assert.ok(round.options.includes(round.reveal.text));
      assert.equal(round.fuse?.of, "numbers-pick");
    }
  });

  it("deals no answers to pick when typed", () => {
    for (const round of firstRounds("type")) {
      assert.equal(round.options, undefined);
      assert.equal(round.fuse?.of, "numbers-type");
    }
  });

  it("deals typed rounds when no ANSWER BY is given", () => {
    const draw = numbersRules.startDraw(pack, {
      direction: "toTarget",
      difficulty: "normal",
    });

    assert.equal(draw.next().options, undefined);
  });
});
