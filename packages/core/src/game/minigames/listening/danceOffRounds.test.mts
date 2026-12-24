/**
 * Unit tests for Dance-off's rounds by difficulty (#1250), run
 * against the real packs.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { isAcceptedAnswer } from "../../../lib/matching.ts";
import {
  askableWords,
  itemTier,
  listPacks,
  loadPack,
} from "../../../packs/index.ts";
import type { LanguagePack } from "../../../packs/types.ts";
import { isRightAnswer } from "../../answer.ts";
import type { Difficulty, MinigameOptions, Round } from "../../types.ts";
import {
  buildSentenceRound,
  builtSentence,
  fullSentence,
  isBuildable,
} from "../sentence-building/sentenceBuildingRounds.ts";
import { sentencePool } from "../shared/grammarGaps.ts";
import {
  danceAnswerBy,
  danceHowToSteps,
  danceOffRules,
} from "./danceOffRounds.ts";
import { hasListeningSentences } from "./listeningRounds.ts";

const packs = await Promise.all(listPacks().map((m) => loadPack(m.id)));

/** A pack with sentences enough for Dance-off. */
const withSentences = packs.find((p) => hasListeningSentences(p));

assert.ok(withSentences);

/** The same pack with no sentences at all. */
const wordsOnly = { ...withSentences, gaps: [] };

/** The first `n` rounds Dance-off deals at these settings. */
function dealt(
  pack: LanguagePack,
  opts: Partial<MinigameOptions> & { difficulty: Difficulty },
  n = 30,
): Round[] {
  const draw = danceOffRules.startDraw(pack, {
    direction: "toTarget",
    ...opts,
  });

  return Array.from({ length: n }, () => draw.next());
}

describe("Dance-off at EASY", () => {
  for (const pack of packs) {
    it(`${pack.meta.id}: says a word and shows four meanings, the word's right and the others wrong`, () => {
      for (const round of dealt(pack, { difficulty: "easy" })) {
        const word = askableWords(pack).find((w) => w.id === round.itemId);
        const options = round.options ?? [];

        assert.ok(word, round.itemId);
        assert.equal(round.promptKind, "toTarget");
        assert.equal(round.prompt.text, word.target);
        assert.equal(round.answerLang.code, pack.meta.base.code);
        assert.equal(options.length, 4, round.promptId);
        assert.ok(options.includes(round.reveal.text), round.promptId);
        assert.equal(
          options.filter((o) => isRightAnswer(pack, round, o)).length,
          1,
          round.promptId,
        );
        assert.equal(round.saidOnce, undefined);
      }
    });
  }

  it("plays at EASY's time for a picked word", () => {
    assert.deepEqual(dealt(withSentences, { difficulty: "easy" }, 1)[0].fuse, {
      of: "words-pick",
      difficulty: "easy",
    });
  });
});

/** The tile indices that place `words` in their order, each tile once. */
function placing(tiles: readonly string[], words: readonly string[]): number[] {
  const used = new Set<number>();

  return words.map((word) => {
    const i = tiles.findIndex((t, j) => t === word && !used.has(j));

    used.add(i);

    return i;
  });
}

describe("Dance-off's words said alike (#963)", () => {
  // Written apart, said the same: 花 and 鼻 are both はな, 书 and 输 both shū.
  for (const { packId, heard, meaning } of [
    { packId: "ja-en", heard: "花", meaning: "nose" },
    { packId: "zh-en", heard: "书", meaning: "to lose (a game)" },
  ]) {
    it(`${packId}: never offers the meaning of a word said like ${heard} as a wrong one`, async () => {
      const pack = await loadPack(packId);
      const word = askableWords(pack).find((w) => w.target === heard);

      assert.ok(word);

      const opts = { arcade: { book: [word.id], level: 1 } } as const;
      const rounds = dealt(pack, { difficulty: "easy", ...opts }, 200).filter(
        (r) => r.itemId === word.id,
      );

      assert.ok(rounds.length > 0);

      for (const round of rounds) {
        assert.ok(!round.options?.includes(meaning), round.options?.join());
      }
    });
  }
});

describe("Dance-off at NORMAL", () => {
  for (const pack of packs.filter((p) => hasListeningSentences(p))) {
    it(`${pack.meta.id}: says a sentence short enough to build and shuffles its tiles; placed in its order it is right, in any other order wrong`, () => {
      const opts = { direction: "toTarget", difficulty: "normal" } as const;
      const pool = sentencePool(pack, opts, isBuildable);
      const rounds = dealt(pack, opts, pool.length);

      assert.equal(new Set(rounds.map((r) => r.promptId)).size, pool.length);

      for (const round of rounds) {
        const gap = pool.find((g) => g.id === round.promptId);
        const tiles = round.options ?? [];

        assert.ok(gap, round.promptId);
        assert.equal(round.promptKind, "gap");
        assert.equal(round.prompt.text, fullSentence(gap));
        assert.equal(round.answerLang.code, pack.meta.target.code);
        assert.equal(round.spoken, true);
        assert.equal(round.itemId, gap.tests);
        assert.equal(round.tier, itemTier(pack, gap.tests));
        assert.equal(round.translation?.text, gap.translation);
        assert.equal(round.reveal.text, fullSentence(gap));
        assert.equal(round.saidOnce, undefined);
        assert.ok(tiles.length >= 3, round.promptId);

        const inOrder = placing(
          tiles,
          buildSentenceRound(pack, gap, false).options ?? [],
        );
        const ordered = builtSentence(round, inOrder);

        assert.ok(
          isRightAnswer(pack, round, ordered),
          `${round.promptId}: ${ordered}`,
        );

        // Every rotation puts a different tile first, whatever the deal.
        for (const k of inOrder.keys()) {
          const built = builtSentence(round, [
            ...inOrder.slice(k),
            ...inOrder.slice(0, k),
          ]);

          if (
            !isAcceptedAnswer(
              built,
              round.accepted,
              pack.matching,
              pack.meta.target.code,
            )
          ) {
            assert.ok(
              !isRightAnswer(pack, round, built),
              `${round.promptId}: ${built}`,
            );
          }
        }
      }
    });
  }

  it("plays at NORMAL's time for a built sentence", () => {
    assert.deepEqual(
      dealt(withSentences, { difficulty: "normal" }, 1)[0].fuse,
      { of: "sentences-build", difficulty: "normal" },
    );
  });

  it("plays EASY's words, picked by meaning, in a pack without sentences enough, at NORMAL's time", () => {
    for (const round of dealt(wordsOnly, { difficulty: "normal" })) {
      assert.equal(round.promptKind, "toTarget");
      assert.equal(round.answerLang.code, wordsOnly.meta.base.code);
      assert.equal(round.options?.length, 4);
      assert.deepEqual(round.fuse, { of: "words-pick", difficulty: "normal" });
    }
  });
});

describe("Dance-off at HARD", () => {
  it("builds a sentence said only once, at NORMAL's time, not shorter", () => {
    for (const round of dealt(withSentences, { difficulty: "hard" })) {
      assert.equal(round.promptKind, "gap");
      assert.ok((round.options?.length ?? 0) >= 3, round.promptId);
      assert.equal(round.saidOnce, true);
      assert.deepEqual(round.fuse, {
        of: "sentences-build",
        difficulty: "normal",
      });
    }
  });

  it("plays EASY's words said only once in a pack without sentences enough, at NORMAL's time", () => {
    for (const round of dealt(wordsOnly, { difficulty: "hard" })) {
      assert.equal(round.promptKind, "toTarget");
      assert.equal(round.options?.length, 4);
      assert.equal(round.saidOnce, true);
      assert.deepEqual(round.fuse, { of: "words-pick", difficulty: "normal" });
    }
  });
});

describe("danceOffRules.sampleRound", () => {
  for (const pack of [withSentences, wordsOnly]) {
    for (const difficulty of ["easy", "normal", "hard"] as const) {
      it(`${pack.meta.id}${pack.gaps.length ? "" : " without sentences"} at ${difficulty}: the ready screen's round is answered and timed as the first round, the same every call`, () => {
        const opts = { direction: "toTarget", difficulty } as const;
        const sample = danceOffRules.sampleRound(pack, opts);
        const [first] = dealt(pack, { difficulty }, 1);

        assert.equal(sample.promptKind, first.promptKind);
        assert.equal(sample.answerLang.code, first.answerLang.code);
        assert.ok(sample.options, "picked or built, never typed");
        assert.equal(sample.saidOnce, first.saidOnce);
        assert.deepEqual(sample.fuse, first.fuse);
        assert.deepEqual(danceOffRules.sampleRound(pack, opts), sample);
      });
    }
  }
});

describe("Dance-off's arcade word mix (#1247)", () => {
  const ko = packs.find((p) => p.meta.id === "ko-en");

  assert.ok(ko);

  it("deals an arcade run's words at EASY: the Wordbook's of any tier, then new ones", () => {
    const book = askableWords(ko)
      .filter((w) => w.tier === 3)
      .slice(0, 30)
      .map((w) => w.id);
    const rounds = dealt(
      ko,
      { difficulty: "easy", arcade: { book, level: 1 } },
      80,
    );

    assert.ok(rounds.some((r) => book.includes(r.itemId)));
    assert.ok(
      rounds
        .filter((r) => !book.includes(r.itemId))
        .every((r) => itemTier(ko, r.itemId) === 1),
    );
  });

  it("builds a guest's arcade sentences testing tier 1 items at HARD", () => {
    const rounds = dealt(ko, {
      difficulty: "hard",
      arcade: { book: null, level: 3 },
    });

    assert.ok(rounds.every((r) => r.promptKind === "gap"));
    assert.ok(rounds.every((r) => itemTier(ko, r.itemId) === 1));
  });
});

describe("Dance-off's grammar point (#1005)", () => {
  it("builds only the sentences testing it", () => {
    const ko = packs.find((p) => p.meta.id === "ko-en");

    assert.ok(ko);

    for (const difficulty of ["normal", "hard"] as const) {
      const rounds = dealt(ko, {
        difficulty,
        grammar: "grammar.topic-particle",
        arcade: { book: [], level: 1 },
      });

      assert.ok(
        rounds.every((r) => r.itemId === "grammar.topic-particle"),
        difficulty,
      );
    }
  });
});

describe("danceAnswerBy", () => {
  it("is how the run is answered, kept with its saved game (#1210): picked at EASY, built at NORMAL and HARD, picked without sentences", () => {
    const at = (pack: LanguagePack, difficulty: Difficulty) =>
      danceAnswerBy(pack, { direction: "toTarget", difficulty });

    assert.equal(at(withSentences, "easy"), "pick");
    assert.equal(at(withSentences, "normal"), "build");
    assert.equal(at(withSentences, "hard"), "build");
    assert.equal(at(wordsOnly, "normal"), "pick");
    assert.equal(at(wordsOnly, "hard"), "pick");
  });
});

describe("danceHowToSteps", () => {
  const steps = (pack: LanguagePack, difficulty: Difficulty) =>
    danceHowToSteps(pack, { direction: "toTarget", difficulty });

  it("hears a word and picks its meaning at EASY, builds a sentence at NORMAL, and one said once at HARD", () => {
    assert.deepEqual(steps(withSentences, "easy"), [
      "danceOff.howTo.word",
      "listening.meaningPicksLabel",
      "minigameInfo.listening.steps.2",
    ]);
    assert.deepEqual(steps(withSentences, "normal"), [
      "danceOff.howTo.sentence",
      "danceOff.howTo.build",
      "minigameInfo.listening.steps.2",
    ]);
    assert.deepEqual(steps(withSentences, "hard"), [
      "danceOff.howTo.sentenceOnce",
      "danceOff.howTo.build",
      "minigameInfo.listening.steps.2",
    ]);
  });

  it("picks words at every difficulty in a pack without sentences, HARD's said once", () => {
    assert.deepEqual(steps(wordsOnly, "normal"), steps(withSentences, "easy"));
    assert.deepEqual(steps(wordsOnly, "hard"), [
      "danceOff.howTo.wordOnce",
      "listening.meaningPicksLabel",
      "minigameInfo.listening.steps.2",
    ]);
  });
});
