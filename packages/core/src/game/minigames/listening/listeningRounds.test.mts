/**
 * Unit tests for Listening's rounds, run against the real packs.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  askableGaps,
  askableWords,
  listPacks,
  loadPack,
} from "../../../packs/index.ts";
import { hasListeningSentences, heardBases } from "./listeningRounds.ts";

const packs = await Promise.all(listPacks().map((m) => loadPack(m.id)));

describe("heardBases", () => {
  it("takes every meaning of a word that sounds the same, as context can't be heard", async () => {
    const pack = await loadPack("en-ko");
    const bat = askableWords(pack).find((w) => w.target === "bat (animal)");

    assert.ok(bat);
    const bases = heardBases(pack, bat);

    assert.ok(bases.includes("박쥐"));
    assert.ok(bases.includes("방망이"));
  });
});

describe("hasListeningSentences", () => {
  it("needs four different translations to deal from", () => {
    const pack = packs[0];
    const gaps = askableGaps(pack);
    const few = gaps.filter((g) => g.translation === gaps[0].translation);

    assert.equal(hasListeningSentences(pack), true);
    assert.equal(hasListeningSentences({ ...pack, gaps: [] }), false);
    assert.equal(hasListeningSentences({ ...pack, gaps: few }), false);
  });
});
