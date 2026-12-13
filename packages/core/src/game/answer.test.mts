/**
 * Unit tests for how a solo answer is judged: a picked option must be exactly
 * the right one, while a typed answer keeps the pack's loose matching.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { askableGaps, askableWords, loadPack } from "../packs/index.ts";
import type { LanguagePack } from "../packs/types.ts";
import { answered } from "./answer.ts";
import type { DuelAction } from "./duel.ts";
import {
  buildGapRound,
  gapGuardRules,
} from "./minigames/gap-guard/gapGuardRounds.ts";
import {
  buildRound,
  wordStrikeRules,
} from "./minigames/word-strike/wordStrikeRounds.ts";

const pl = await loadPack("pl-en");
const fr = await loadPack("fr-en");

function gapRound(pack: LanguagePack, id: string) {
  const gap = askableGaps(pack).find((g) => g.id === id);

  assert.ok(gap, id);

  return buildGapRound(pack, gap, gap.options);
}

/** Whose heart an answer breaks, and why. */
const verdict = (action: DuelAction) =>
  action.type === "resolve" ? [action.loser, action.reason] : action.type;

const cases = [
  {
    pack: pl,
    gap: "gap.she-teacher",
    right: "nauczycielką",
    lookAlike: "nauczycielka",
  },
  {
    pack: fr,
    gap: "gap.i-ate-at-restaurant",
    right: "mangé",
    lookAlike: "mange",
  },
];

describe("answered: a Gap Guard pick that differs only by an accent", () => {
  for (const { pack, gap, right, lookAlike } of cases) {
    const round = gapRound(pack, gap);

    it(`${gap}: "${lookAlike}" is wrong`, () => {
      const action = answered(pack, gapGuardRules, round, lookAlike);

      assert.deepEqual(verdict(action), ["you", "wrong"]);
    });

    it(`${gap}: "${right}" is right`, () => {
      const action = answered(pack, gapGuardRules, round, right);

      assert.deepEqual(verdict(action), ["rival", "correct"]);
    });
  }
});

describe("answered: a typed Word Strike answer", () => {
  it("is still accepted without accents", () => {
    const wife = askableWords(pl).find((w) => w.id === "żona.wife");

    assert.ok(wife);
    const round = buildRound(
      pl,
      { direction: "toTarget", difficulty: "hard" },
      wife,
    );
    const action = answered(pl, wordStrikeRules, round, "zona");

    assert.deepEqual(verdict(action), ["rival", "correct"]);
  });
});
