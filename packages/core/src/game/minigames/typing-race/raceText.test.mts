/**
 * Unit tests for Typing race's text: the gap sentences a run deals (#1218),
 * and the words it falls back to, run against the real packs.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { MAX_TIER } from "../../../config/game.ts";
import { withoutClarifier } from "../../../lib/matching.ts";
import {
  askableGaps,
  itemTier,
  listPacks,
  loadPack,
} from "../../../packs/index.ts";
import { GAP_MARKER } from "../../../packs/types.ts";
import { offeredGrammar } from "../shared/grammarGaps.ts";
import { dealAhead, racePool, startRaceDraw } from "./raceText.ts";

const packs = await Promise.all(listPacks().map((m) => loadPack(m.id)));
/** Packs with gap sentences; one without deals words (tested below). */
const sentencePacks = packs.filter((p) => askableGaps(p).length > 0);

describe("the text", () => {
  it("is each gap sentence with its gap filled in, split into words", () => {
    for (const pack of sentencePacks) {
      const pool = racePool(pack, { difficulty: "hard" });

      assert.equal(pool.length, askableGaps(pack).length, pack.meta.id);

      for (const piece of pool) {
        const gap = pack.gaps.find((g) => g.id === piece.promptId);

        assert.ok(gap);
        assert.equal(piece.itemId, gap.tests);
        assert.equal(
          piece.words.join(" "),
          gap.sentence.replace(GAP_MARKER, gap.answer).replace(/\s+/gu, " "),
        );
        assert.ok(piece.words.every((w) => w.length > 0 && !/\s/u.test(w)));
        assert.equal(piece.translation, gap.translation);
      }
    }
  });

  it("counts a sentence as the tier of the item it tests", () => {
    for (const pack of sentencePacks) {
      for (const piece of racePool(pack, { difficulty: "easy" })) {
        assert.ok(itemTier(pack, piece.itemId) <= MAX_TIER.easy);
      }
    }
  });

  it("deals an arcade run's sentences (#1247): Wordbook items' first, at every difficulty", () => {
    const ko = packs.find((p) => p.meta.id === "ko-en");

    assert.ok(ko);

    const book = [...new Set(askableGaps(ko).map((g) => g.tests))].slice(-5);

    for (const difficulty of ["easy", "hard"] as const) {
      const pool = racePool(ko, { difficulty, arcade: { book, level: 1 } });
      const own = pool.filter((piece) => book.includes(piece.itemId));

      assert.ok(own.length > 0);
      assert.deepEqual(pool.slice(0, own.length), own);
      assert.ok(pool.length <= 40);
    }
  });

  it("deals only a grammar point's sentences with one (#1005), at every difficulty", () => {
    // English for Korean speakers has no grammar points yet.
    const withGrammar = sentencePacks.filter(
      (pack) => offeredGrammar(pack).length > 0,
    );

    assert.ok(withGrammar.length > 0);

    for (const pack of withGrammar) {
      for (const point of offeredGrammar(pack)) {
        for (const difficulty of ["easy", "normal", "hard"] as const) {
          const pool = racePool(pack, {
            difficulty,
            grammar: point.id,
            arcade: { book: [], level: 1 },
          });

          assert.ok(pool.length >= 5, point.id);
          assert.ok(
            pool.every((piece) => piece.itemId === point.id),
            point.id,
          );
        }
      }
    }
  });

  it("falls back to every word when the difficulty has no sentences", () => {
    for (const source of packs) {
      const pack = { ...source, gaps: [] };
      const pool = racePool(pack, { difficulty: "easy" });

      assert.ok(pool.length > 0, pack.meta.id);

      for (const piece of pool) {
        const word = pack.words.find((w) => w.id === piece.itemId);

        assert.ok(word, piece.itemId);
        assert.equal(piece.promptId, word.id);
        assert.equal(piece.words.join(" "), withoutClarifier(word.target));
        assert.ok(!word.retired);
      }
    }
  });

  it("leaves a fallback word's context out of what is typed", async () => {
    const pack = { ...(await loadPack("en-ko")), gaps: [] };
    const bat = pack.words.find((w) => w.target === "bat (animal)");

    assert.ok(bat);
    assert.deepEqual(
      racePool(pack, { difficulty: "hard" }).find((p) => p.itemId === bat.id)
        ?.words,
      ["bat"],
    );
  });
});

describe("the draw", () => {
  it("never deals the same piece twice in a row, endlessly", () => {
    const pack = packs[0];
    const draw = startRaceDraw(racePool(pack, { difficulty: "easy" }));
    let last = "";

    for (let i = 0; i < 500; i++) {
      const piece = draw.next();

      assert.notEqual(piece.promptId, last);
      last = piece.promptId;
    }
  });

  it("works missed items in early", () => {
    const pack = packs[0];
    const pool = racePool(pack, { difficulty: "hard" });
    const missed = pool.slice(-3).map((p) => p.itemId);
    const draw = startRaceDraw(pool);

    draw.workIn(missed);
    const first = Array.from({ length: 9 }, () => draw.next().itemId);

    assert.ok(missed.every((id) => first.includes(id)));
  });

  it("deals pieces until enough words are ahead", () => {
    const draw = startRaceDraw(racePool(packs[0], { difficulty: "hard" }));
    const pieces = dealAhead(draw, 30);
    const words = pieces.flatMap((p) => p.words).length;

    assert.ok(words >= 30);
    assert.ok(words - (pieces.at(-1)?.words.length ?? 0) < 30);
    assert.deepEqual(dealAhead(draw, 0), []);
  });
});
