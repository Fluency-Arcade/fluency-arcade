/**
 * Unit tests for Ticket office's rules in the app: its difficulty sets how
 * it is answered (#1248), four answers of the round's kind at EASY and none
 * at NORMAL or HARD, whatever ANSWER BY a caller passes.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { Difficulty } from "@fluency-arcade/core/game/types";
import { loadPack } from "@fluency-arcade/core/packs/index";

import { numbersRules } from "./numbersRules.ts";

const pack = await loadPack("es-en");

/** The first rounds of a run at this difficulty. */
const firstRounds = (difficulty: Difficulty) => {
  const draw = numbersRules.startDraw(pack, {
    direction: "toTarget",
    difficulty,
    answerBy: "type",
  });

  return Array.from({ length: 12 }, () => draw.next());
};

describe("numbersRules", () => {
  it("deals four answers, the right one among them, at EASY", () => {
    for (const round of firstRounds("easy")) {
      assert.equal(round.options?.length, 4);
      assert.ok(round.options.includes(round.reveal.text));
      assert.equal(round.fuse?.of, "numbers-pick");
    }
  });

  it("deals no answers to pick at NORMAL or HARD, which are typed", () => {
    for (const difficulty of ["normal", "hard"] as const) {
      for (const round of firstRounds(difficulty)) {
        assert.equal(round.options, undefined);
        assert.equal(round.fuse?.of, "numbers-type");
      }
    }
  });

  it("writes the prompt out at NORMAL and not at HARD", () => {
    assert.ok(firstRounds("normal").every((round) => round.written));
    assert.ok(firstRounds("hard").every((round) => !round.written));
  });

  it("gives EASY's ready screen round four answers, so its ticket shows four", () => {
    const sample = (difficulty: Difficulty) =>
      numbersRules.sampleRound(pack, { direction: "toTarget", difficulty });

    assert.equal(sample("easy").options?.length, 4);
    assert.equal(sample("normal").options, undefined);
  });
});
