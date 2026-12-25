/**
 * Unit tests for Red pen's rounds (#1308): a gap sentence chalked as tiles
 * with one wrong tile or none, and the run's draw.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { RED_PEN, RULES } from "../../config/game.ts";
import { seededRandom } from "../../lib/random.ts";
import {
  askableGaps,
  itemTier,
  listPacks,
  loadPack,
} from "../../packs/index.ts";
import type { GapPrompt } from "../../packs/types.ts";
import {
  buildPenRound,
  chalked,
  correctedParts,
  fitsBoard,
  redPenGaps,
  samplePenRound,
  startRedPenDraw,
  wrongFillings,
} from "./redPenRounds.ts";

const ko = await loadPack("ko-en");
const ja = await loadPack("ja-en");

const gap = (over: Partial<GapPrompt>): GapPrompt => ({
  id: "gap.test",
  kind: "gap",
  tests: "grammar.test",
  sentence: "저는 사과___ 먹어요.",
  answer: "를",
  options: ["를", "가", "이"],
  translation: "I eat an apple.",
  ...over,
});

describe("chalked", () => {
  it("splits a spaced sentence on spaces, the wrong tile the one the gap falls in", () => {
    assert.deepEqual(chalked(gap({}), "가"), {
      tiles: ["저는", "사과가", "먹어요."],
      index: 1,
      right: "사과를",
    });
  });

  it("finds a gap at the start, in the middle and at the end", () => {
    const at = (sentence: string) =>
      chalked(gap({ sentence, answer: "x", options: ["x", "y", "z"] }), "y");

    assert.deepEqual(at("___ b c."), {
      tiles: ["y", "b", "c."],
      index: 0,
      right: "x",
    });
    assert.deepEqual(at("a ___ c."), {
      tiles: ["a", "y", "c."],
      index: 1,
      right: "x",
    });
    assert.deepEqual(at("a b ___."), {
      tiles: ["a", "b", "y."],
      index: 2,
      right: "x.",
    });
  });

  it("keeps a filling of several words on one tile", () => {
    const made = chalked(
      gap({
        sentence: "The ___ is broken.",
        answer: "washing machine",
        options: ["washing machine", "bus stop", "post office"],
      }),
      "bus stop",
    );

    assert.deepEqual(made, {
      tiles: ["The", "bus stop", "is", "broken."],
      index: 1,
      right: "washing machine",
    });
  });

  it("keeps punctuation set apart by a space on its word, never a tile of its own", () => {
    const made = chalked(
      gap({
        sentence: "Tu ___ toujours tes clés !",
        answer: "oublies",
        options: ["oublies", "oublie", "oubliez"],
      }),
      "oublie",
    );

    assert.deepEqual(made.tiles, ["Tu", "oublie", "toujours", "tes", "clés !"]);
    assert.equal(made.index, 1);
  });

  it("uses a sentence's hand-split tiles, the wrong tile the one the gap falls in", () => {
    const made = chalked(
      gap({
        sentence: "これ___何ですか。",
        answer: "は",
        options: ["は", "が", "を"],
        tiles: ["これ", "は", "何", "ですか。"],
      }),
      "が",
    );

    assert.deepEqual(made, {
      tiles: ["これ", "が", "何", "ですか。"],
      index: 1,
      right: "は",
    });
  });

  it("swaps only the gap's part of a hand-split tile", () => {
    const made = chalked(
      gap({
        sentence: "水を飲___。",
        answer: "みます",
        options: ["みます", "みません", "む"],
        tiles: ["水", "を", "飲みます。"],
      }),
      "む",
    );

    assert.deepEqual(made, {
      tiles: ["水", "を", "飲む。"],
      index: 2,
      right: "飲みます。",
    });
  });

  it("joins the hand-split tiles a gap runs across into one", () => {
    const made = chalked(
      gap({
        sentence: "学校___行きます。",
        answer: "には",
        options: ["には", "で", "を"],
        tiles: ["学校", "に", "は", "行きます。"],
      }),
      "で",
    );

    assert.deepEqual(made, {
      tiles: ["学校", "で", "行きます。"],
      index: 1,
      right: "には",
    });
  });

  it("chalks the right sentence when filled with the answer", () => {
    assert.deepEqual(chalked(gap({}), "를").tiles, [
      "저는",
      "사과를",
      "먹어요.",
    ]);
  });
});

describe("fitsBoard", () => {
  const ofTiles = (n: number) =>
    gap({
      sentence: `___ ${Array.from({ length: n - 1 }, () => "a").join(" ")}`,
    });

  it("takes sentences of Sentence building's 3 to 8 tiles", () => {
    const { min, max } = RULES.sentenceWords;

    assert.equal(fitsBoard(ofTiles(min - 1)), false);
    assert.equal(fitsBoard(ofTiles(min)), true);
    assert.equal(fitsBoard(ofTiles(max)), true);
    assert.equal(fitsBoard(ofTiles(max + 1)), false);
  });
});

describe("wrongFillings", () => {
  it("is the gap's wrong options", () => {
    assert.deepEqual(wrongFillings(gap({})), ["가", "이"]);
  });

  it("leaves out an option whose wrong tile reads as another tile does", () => {
    const twin = gap({
      sentence: "Je ___ suis pas fatigué.",
      answer: "ne",
      options: ["ne", "pas", "le"],
    });

    // `Je pas suis pas fatigué.` has two tiles reading pas: which is the mistake?
    assert.deepEqual(wrongFillings(twin), ["le"]);
    assert.equal(fitsBoard(twin), true);
  });

  it("leaves a sentence out when every wrong option makes a twin", () => {
    const twins = gap({
      sentence: "a ___ b c",
      answer: "d",
      options: ["d", "a", "b"],
    });

    assert.deepEqual(wrongFillings(twins), []);
    assert.equal(fitsBoard(twins), false);
  });
});

describe("buildPenRound", () => {
  it("is a wrong sentence with the wrong option: the tested item's gap round, the right sentence as its reveal", () => {
    const g = redPenGaps(ko)[0];
    const wrong = g.options.find((o) => o !== g.answer) ?? "";
    const round = buildPenRound(ko, g, { filling: wrong, mode: "normal" });

    assert.equal(round.itemId, g.tests);
    assert.equal(round.promptId, g.id);
    assert.equal(round.promptKind, "gap");
    assert.equal(round.prompt.text, g.sentence.replace("___", wrong));
    assert.equal(round.reveal.text, g.sentence.replace("___", g.answer));
    assert.equal(round.translation?.text, g.translation);
    assert.equal(round.translation.lang, "en");
    assert.ok(round.pen?.wrong);
    assert.equal(round.pen.allGood, true);
    assert.equal(round.pen.fix, false);
    assert.deepEqual(round.fuse, { of: "red-pen", difficulty: "normal" });
  });

  it("is a right sentence with the answer: no wrong tile", () => {
    const g = redPenGaps(ko)[0];
    const round = buildPenRound(ko, g, { filling: g.answer, mode: "hard" });

    assert.equal(round.pen?.wrong, null);
    assert.equal(round.prompt.text, round.reveal.text);
  });

  it("gives HARD the gap's three options for the fix, and EASY no ALL GOOD and its longer time", () => {
    const g = redPenGaps(ko)[0];
    const wrong = g.options.find((o) => o !== g.answer) ?? "";
    const hard = buildPenRound(ko, g, { filling: wrong, mode: "hard" });
    const easy = buildPenRound(ko, g, { filling: wrong, mode: "easy" });

    assert.equal(hard.pen?.fix, true);
    assert.deepEqual([...(hard.options ?? [])].sort(), [...g.options].sort());
    assert.deepEqual(hard.accepted, [g.answer]);
    assert.deepEqual(hard.fuse, { of: "red-pen", difficulty: "normal" });
    assert.equal(easy.pen?.allGood, false);
    assert.equal(easy.pen.fix, false);
    assert.deepEqual(easy.fuse, { of: "red-pen", difficulty: "easy" });
  });

  it("marks a round from hand-split tiles as joined", () => {
    const g = redPenGaps(ja)[0];

    assert.equal(
      buildPenRound(ja, g, { filling: g.answer, mode: "normal" }).joined,
      true,
    );
  });
});

describe("every pack", () => {
  it("chalks each sentence that fits with exactly one wrong tile, for both wrong options", async () => {
    for (const meta of listPacks()) {
      const pack = await loadPack(meta.id);
      const gaps = redPenGaps(pack);

      assert.ok(gaps.length >= 100, `${meta.id} has ${gaps.length} sentences`);

      for (const g of gaps) {
        const right = chalked(g, g.answer);
        const wrongs = g.options.filter((o) => o !== g.answer);

        assert.equal(wrongs.length, 2, g.id);
        assert.equal(
          right.tiles.join(g.tiles ? "" : " "),
          g.sentence.replace("___", g.answer),
          g.id,
        );

        for (const option of wrongs) {
          const made = chalked(g, option);
          const differ = made.tiles.filter((t, i) => t !== right.tiles[i]);

          assert.equal(made.tiles.length, right.tiles.length, g.id);
          assert.equal(differ.length, 1, `${meta.id} ${g.id} ${option}`);
          assert.equal(right.tiles[made.index], made.right, g.id);
          assert.notEqual(made.tiles[made.index], made.right, g.id);
        }
      }
    }
  });

  it("never chalks a wrong tile that reads as another tile of its sentence", async () => {
    for (const meta of listPacks()) {
      for (const g of redPenGaps(await loadPack(meta.id))) {
        const fillings = wrongFillings(g);

        assert.ok(fillings.length > 0, `${meta.id} ${g.id}`);

        for (const filling of fillings) {
          const { tiles, index } = chalked(g, filling);

          assert.equal(
            tiles.filter((tile) => tile === tiles[index]).length,
            1,
            `${meta.id} ${g.id} ${tiles.join("|")}`,
          );
        }
      }
    }
  });

  it("leaves out sentences that don't fit the board", () => {
    assert.ok(redPenGaps(ko).length < askableGaps(ko).length);
    assert.ok(redPenGaps(ko).every(fitsBoard));
  });
});

describe("samplePenRound", () => {
  it("is the same wrong sentence every time", () => {
    const a = samplePenRound(ko, "normal");

    assert.ok(a.pen?.wrong);
    assert.deepEqual(samplePenRound(ko, "normal"), a);
  });
});

describe("startRedPenDraw", () => {
  const guest = { book: null, level: 1 } as const;
  const deal = (mode: "easy" | "normal" | "hard", n: number, seed = "a") => {
    const draw = startRedPenDraw(ko, mode, guest, seededRandom(seed));

    return Array.from({ length: n }, () => draw.next());
  };

  it("deals only wrong sentences on EASY", () => {
    assert.ok(deal("easy", 80).every((r) => r.pen?.wrong));
  });

  it("deals one right sentence in four on NORMAL and HARD, never two running", () => {
    for (const mode of ["normal", "hard"] as const) {
      for (const seed of ["a", "b", "c", "d"]) {
        const rounds = deal(mode, 400, seed);
        const right = rounds.map((r) => r.pen?.wrong === null);

        assert.equal(right.filter(Boolean).length, 400 / RED_PEN.rightEvery);
        assert.ok(right.every((r, i) => !(r && right[i + 1])));
      }
    }
  });

  it("doesn't deal the right sentence at one spot of every four", () => {
    const spots = new Set(
      deal("normal", 400)
        .map((r, i) => (r.pen?.wrong === null ? i % RED_PEN.rightEvery : -1))
        .filter((i) => i >= 0),
    );

    assert.ok(spots.size > 1);
  });

  it("uses both of a gap's wrong options", () => {
    const used = new Map<string, Set<string>>();

    for (const r of deal("easy", 2000)) {
      const { pen } = r;

      if (pen?.wrong) {
        used.set(
          r.promptId,
          (used.get(r.promptId) ?? new Set()).add(pen.tiles[pen.wrong.index]),
        );
      }
    }

    assert.ok([...used.values()].some((s) => s.size === 2));
    assert.ok([...used.values()].every((s) => s.size <= 2));
  });

  it("deals every sentence before one comes back", () => {
    const pool = redPenGaps(ko).filter((g) => itemTier(ko, g.tests) === 1);
    const ids = deal("easy", pool.length).map((r) => r.promptId);

    assert.equal(new Set(ids).size, pool.length);
  });

  it("deals a guest the sentences testing tier 1 items, and an account its Wordbook's first", () => {
    assert.ok(deal("easy", 300).every((r) => r.tier === 1));

    const tested = redPenGaps(ko).find((g) => itemTier(ko, g.tests) > 1);

    assert.ok(tested);

    const draw = startRedPenDraw(
      ko,
      "easy",
      { book: [tested.tests], level: 1 },
      seededRandom("a"),
    );
    const dealt = Array.from({ length: 60 }, () => draw.next());

    assert.ok(dealt.some((r) => r.itemId === tested.tests));
  });
});

describe("correctedParts", () => {
  it("splits the right sentence around the corrected word, in a spaced and an unspaced script", () => {
    const spaced = gap({ tests: redPenGaps(ko)[0].tests });
    const split = redPenGaps(ja)[0];
    const [wrong] = wrongFillings(split);

    assert.deepEqual(
      correctedParts(
        buildPenRound(ko, spaced, { filling: "가", mode: "normal" }),
      ),
      { before: "저는 ", corrected: "사과를", after: " 먹어요." },
    );

    const parts = correctedParts(
      buildPenRound(ja, split, { filling: wrong, mode: "normal" }),
    );

    assert.ok(parts);
    assert.equal(parts.corrected, chalked(split, wrong).right);
    assert.ok(!parts.before.endsWith(" ") && !parts.after.startsWith(" "));
  });

  it("is null for a right sentence, which has no corrected word", () => {
    const g = redPenGaps(ko)[0];

    assert.equal(
      correctedParts(buildPenRound(ko, g, { filling: g.answer, mode: "hard" })),
      null,
    );
  });

  it("reads as the right sentence for every sentence and wrong option of every pack", async () => {
    for (const meta of listPacks()) {
      const pack = await loadPack(meta.id);

      for (const g of redPenGaps(pack)) {
        for (const filling of wrongFillings(g)) {
          const round = buildPenRound(pack, g, { filling, mode: "normal" });
          const parts = correctedParts(round);

          assert.ok(parts, g.id);
          assert.equal(
            parts.before + parts.corrected + parts.after,
            round.reveal.text,
            g.id,
          );
        }
      }
    }
  });
});
