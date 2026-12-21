/**
 * Unit tests for Listening's typed rounds, run against the real packs.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  withoutSpacing,
  withoutUnheard,
} from "../../../features/story/lineAnswer.ts";
import { isAcceptedAnswer } from "../../../lib/matching.ts";
import {
  askableGaps,
  askableWords,
  itemTier,
  listPacks,
  loadPack,
} from "../../../packs/index.ts";
import { isRightAnswer } from "../../answer.ts";
import type { MinigameOptions, Round } from "../../types.ts";
import { withWordChoices } from "../multiple-choice/multipleChoiceRounds.ts";
import {
  buildSentenceRound,
  builtSentence,
  fullSentence,
  isBuildable,
} from "../sentence-building/sentenceBuildingRounds.ts";
import { topicGaps, topicWords } from "../shared/topicWords.ts";
import { hasListeningSentences, heardBases } from "./listeningRounds.ts";
import {
  buildTypedListeningRound,
  buildTypedListeningSentenceRound,
  sampleTypedListeningRound,
  startTypedListeningDraw,
  typedListeningRules,
} from "./typedListeningRounds.ts";

const packs = await Promise.all(listPacks().map((m) => loadPack(m.id)));

/** The sentence punctuation a player can't hear, written out apart from the code under test. */
const UNHEARD = /[?¿!¡,;:…«»"“”？！，、；：]/gu;

describe("buildTypedListeningRound", () => {
  for (const pack of packs) {
    it(`${pack.meta.id}: speaks the target word, typed back as it is written, with no options`, () => {
      for (const word of askableWords(pack)) {
        const round = buildTypedListeningRound(pack, word);

        assert.equal(round.spoken, true);
        assert.equal(round.promptKind, "toTarget");
        assert.equal(round.itemId, word.id);
        assert.equal(round.promptId, word.id);
        assert.equal(round.prompt.text, word.target);
        assert.equal(round.prompt.lang, pack.meta.target.code);
        assert.equal(round.answerLang.code, pack.meta.target.code);
        assert.equal(round.options, undefined);
        assert.equal(round.translation?.text, word.base[0]);
        assert.equal(round.translation.lang, pack.meta.base.code);
        assert.equal(round.reveal.text, word.target);
        assert.ok(isRightAnswer(pack, round, word.target), word.id);

        for (const alt of word.targetAlt ?? []) {
          assert.ok(isRightAnswer(pack, round, alt), `${word.id}: ${alt}`);
        }
      }
    });
  }

  it("takes a word's reading in its script, so kana typed for a kanji word is right", async () => {
    const pack = await loadPack("ja-en");
    const word = askableWords(pack).find((w) => w.target === "私");

    assert.ok(word);
    const round = buildTypedListeningRound(pack, word);

    assert.ok(isRightAnswer(pack, round, "わたし"));
    assert.equal(round.prompt.reading, "わたし");
  });

  it("takes a word said the same, its clarifier left out: bat is right for bat (animal)", async () => {
    const pack = await loadPack("en-ko");
    const bat = askableWords(pack).find((w) => w.target === "bat (animal)");

    assert.ok(bat);
    assert.ok(isRightAnswer(pack, buildTypedListeningRound(pack, bat), "bat"));
  });

  it("doesn't take another word, or nothing", async () => {
    const pack = await loadPack("es-en");
    const [first, second] = askableWords(pack);
    const round = buildTypedListeningRound(pack, first);

    assert.equal(isRightAnswer(pack, round, second.target), false);
    assert.equal(isRightAnswer(pack, round, ""), false);
  });

  it("doesn't count spaces or full stops", async () => {
    const pack = await loadPack("es-en");
    const word = askableWords(pack).find((w) => w.target.includes(" "));

    assert.ok(word);
    const round = buildTypedListeningRound(pack, word);

    assert.ok(
      isRightAnswer(pack, round, `${word.target.replaceAll(" ", "")}.`),
      word.target,
    );
  });
});

describe("buildTypedListeningSentenceRound", () => {
  for (const pack of packs) {
    it(`${pack.meta.id}: speaks the filled sentence, typed back with or without its spaces and full stops, counted under the gap of the item it tests`, () => {
      for (const gap of askableGaps(pack)) {
        const round = buildTypedListeningSentenceRound(pack, gap);
        const said = fullSentence(gap);

        assert.equal(round.spoken, true);
        assert.equal(round.promptKind, "gap");
        assert.equal(round.itemId, gap.tests);
        assert.equal(round.promptId, gap.id);
        assert.equal(round.tier, itemTier(pack, gap.tests));
        assert.equal(round.prompt.text, said);
        assert.equal(round.answerLang.code, pack.meta.target.code);
        assert.equal(round.options, undefined);
        assert.equal(round.translation?.text, gap.translation);
        assert.ok(isRightAnswer(pack, round, said), gap.id);
        assert.ok(isRightAnswer(pack, round, withoutSpacing(said)), gap.id);
      }
    });

    it(`${pack.meta.id}: takes the sentence without the punctuation you can't hear, but not with a word changed`, () => {
      for (const gap of askableGaps(pack)) {
        const round = buildTypedListeningSentenceRound(pack, gap);
        const changed = gap.sentence.replace("___", "zzz");

        assert.ok(
          isRightAnswer(pack, round, fullSentence(gap).replace(UNHEARD, "")),
          gap.id,
        );
        assert.equal(isRightAnswer(pack, round, changed), false, gap.id);
        assert.equal(
          isRightAnswer(pack, round, changed.replace(UNHEARD, "")),
          false,
          gap.id,
        );
      }
    });
  }

  it("doesn't count question marks, commas or full-width marks", async () => {
    const typed = async (packId: string, gapId: string, given: string) => {
      const pack = await loadPack(packId);
      const gap = askableGaps(pack).find((g) => g.id === gapId);

      assert.ok(gap, gapId);

      return isRightAnswer(
        pack,
        buildTypedListeningSentenceRound(pack, gap),
        given,
      );
    };

    assert.ok(await typed("es-en", "gap.where-key", "Donde esta la llave"));
    assert.ok(await typed("zh-en", "gap.what-is-this", "这是什么"));
    assert.ok(
      await typed("es-en", "gap.want-coffee", "quiero un cafe por favor"),
    );
    assert.equal(
      await typed("es-en", "gap.where-key", "¿Dónde es la llave?"),
      false,
    );
  });

  it("counts French apostrophes", async () => {
    const pack = await loadPack("fr-en");
    const gap = askableGaps(pack).find((g) => g.sentence.startsWith("J'aime"));

    assert.ok(gap);
    const round = buildTypedListeningSentenceRound(pack, gap);
    const said = fullSentence(gap);

    assert.ok(isRightAnswer(pack, round, said));
    assert.equal(isRightAnswer(pack, round, said.replace("'", "")), false);
  });

  it("takes the sentence's other word orders", async () => {
    const pack = await loadPack("es-en");
    const gap = askableGaps(pack).find((g) => g.orders?.length);

    assert.ok(gap?.orders);
    const round = buildTypedListeningSentenceRound(pack, gap);

    assert.ok(isRightAnswer(pack, round, gap.orders[0]));
    assert.equal(isRightAnswer(pack, round, gap.sentence), false);
  });
});

describe("withoutSpacing", () => {
  it("leaves out spaces and full stops, the ideographic one too", () => {
    assert.equal(withoutSpacing("Hay un árbol."), "Hayunárbol");
    assert.equal(withoutSpacing("猫が寝ています。"), "猫が寝ています");
    assert.equal(withoutSpacing("¿Qué es?"), "¿Quées?");
  });
});

describe("withoutUnheard", () => {
  it("leaves out spaces, full stops and the punctuation you can't hear", () => {
    assert.equal(withoutUnheard("¿Dónde está la llave?"), "Dóndeestálallave");
    assert.equal(withoutUnheard("这是什么？"), "这是什么");
    assert.equal(
      withoutUnheard("Quiero un café, por favor."),
      "Quierouncaféporfavor",
    );
    assert.equal(withoutUnheard('¡Hola! «Sí»; “no”: "ya"…'), "HolaSínoya");
    assert.equal(withoutUnheard("你好，我、你；他：她！"), "你好我你他她");
  });

  it("keeps apostrophes and hyphens, which are spelling", () => {
    assert.equal(withoutUnheard("J'aime le thé."), "J'aimelethé");
    assert.equal(withoutUnheard("Qu'est-ce que c'est ?"), "Qu'est-cequec'est");
  });
});

describe("startTypedListeningDraw", () => {
  const pack = packs[0];

  it("deals words of the difficulty's tiers, typed, with WORDS", () => {
    const draw = startTypedListeningDraw(pack, {
      direction: "toTarget",
      difficulty: "easy",
    });
    const dealt = Array.from({ length: 20 }, () => draw.next());

    assert.equal(new Set(dealt.map((r) => r.itemId)).size, 20);
    assert.ok(dealt.every((r) => r.tier === 1));
    assert.ok(dealt.every((r) => r.promptKind === "toTarget" && !r.options));
  });

  it("deals gap sentences, typed, with SENTENCES", () => {
    const round = startTypedListeningDraw(pack, {
      direction: "toTarget",
      difficulty: "easy",
      text: "sentences",
    }).next();

    assert.equal(round.promptKind, "gap");
    assert.equal(round.options, undefined);
  });

  it("deals words with SENTENCES when the pack has no gap sentences", () => {
    const round = startTypedListeningDraw(
      { ...pack, gaps: [] },
      { direction: "toTarget", difficulty: "easy", text: "sentences" },
    ).next();

    assert.equal(round.promptKind, "toTarget");
  });
});

describe("startTypedListeningDraw: WORDS FROM and TOPIC (#593)", () => {
  const ko = packs.find((p) => p.meta.id === "ko-en");

  assert.ok(ko);

  const dealt = (opts: Partial<MinigameOptions>, n = 30) => {
    const draw = startTypedListeningDraw(ko, {
      direction: "toTarget",
      difficulty: "easy",
      ...opts,
    });

    return Array.from({ length: n }, () => draw.next());
  };

  it("deals only the topic's words, typed or picked", () => {
    const food = new Set(topicWords(ko, "food").map((w) => w.id));

    for (const answerBy of ["type", "pick"] as const) {
      const rounds = dealt({ topic: "food", answerBy });

      assert.ok(rounds.every((r) => food.has(r.itemId)));
    }
  });

  it("deals only the topic's sentences with SENTENCES (#1004), typed, picked or built", () => {
    const travel = new Set(topicGaps(ko, "travel").map((g) => g.id));

    for (const answerBy of ["type", "pick", "build"] as const) {
      const rounds = dealt({ text: "sentences", topic: "travel", answerBy });

      assert.ok(
        rounds.every((r) => travel.has(r.promptId)),
        answerBy,
      );
    }
  });

  it("deals only the grammar point's sentences with SENTENCES (#1005), typed, picked or built", () => {
    for (const answerBy of ["type", "pick", "build"] as const) {
      for (const difficulty of ["easy", "hard"] as const) {
        const rounds = dealt({
          text: "sentences",
          grammar: "grammar.topic-particle",
          answerBy,
          difficulty,
        });

        assert.ok(
          rounds.every((r) => r.itemId === "grammar.topic-particle"),
          answerBy,
        );
      }
    }
  });

  it("deals from the word mix with WORDS FROM: ALL WORDBOOK takes the Wordbook's words, any tier", () => {
    const book = askableWords(ko)
      .filter((w) => w.tier === 3)
      .slice(0, 40)
      .map((w) => w.id);
    const rounds = dealt({ mix: { book, wordsFrom: 100 } });

    assert.ok(rounds.every((r) => book.includes(r.itemId)));
  });

  it("deals both WORDS FROM sides from the topic", () => {
    const travel = new Set(topicWords(ko, "travel").map((w) => w.id));
    const book = askableWords(ko)
      .slice(0, 60)
      .map((w) => w.id);
    const rounds = dealt({ topic: "travel", mix: { book, wordsFrom: 50 } });

    assert.ok(rounds.every((r) => travel.has(r.itemId)));
  });
});

describe("typedListeningRules", () => {
  it("is Listening's, its sample the pack's first short word", () => {
    for (const pack of packs) {
      const sample = sampleTypedListeningRound(pack);

      assert.equal(typedListeningRules.id, "listening");
      assert.equal(sample.promptKind, "toTarget");
      assert.ok(askableWords(pack).some((w) => w.id === sample.itemId));
    }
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

/** Rounds from a draw until `n` are dealt. */
const deal = (draw: { next: () => Round }, n: number): Round[] =>
  Array.from({ length: n }, () => draw.next());

describe("startTypedListeningDraw: PICK in the target language", () => {
  for (const pack of packs) {
    it(`${pack.meta.id}: four target words, the said one right and the others pack words that are wrong`, () => {
      const draw = startTypedListeningDraw(pack, {
        direction: "toTarget",
        difficulty: "hard",
        answerBy: "pick",
      });
      const targets = new Set(askableWords(pack).map((w) => w.target));

      for (const round of deal(draw, 30)) {
        const options = round.options ?? [];

        assert.equal(options.length, 4, round.promptId);
        assert.equal(new Set(options).size, 4, round.promptId);
        assert.ok(options.includes(round.prompt.text), round.promptId);
        assert.ok(
          options.every((o) => targets.has(o)),
          round.promptId,
        );
        assert.ok(isRightAnswer(pack, round, round.prompt.text));

        for (const wrong of options.filter((o) => o !== round.prompt.text)) {
          assert.ok(
            !isRightAnswer(pack, round, wrong),
            `${round.promptId}: ${wrong}`,
          );
        }

        assert.equal(round.answerLang.code, pack.meta.target.code);
        assert.equal(round.promptKind, "toTarget");
      }
    });
  }
});

describe("a heard word's options (#963)", () => {
  // Said the same, written apart: 花 and 鼻 are both はな, 书 and 输 both shū.
  const SAID_ALIKE = [
    { packId: "ja-en", heard: "花", alike: "鼻", meaning: "nose" },
    { packId: "zh-en", heard: "书", alike: "输", meaning: "to lose (a game)" },
  ];

  for (const { packId, heard, alike, meaning } of SAID_ALIKE) {
    it(`${packId}: never offers a word said like ${heard} as a wrong one, and takes it typed`, async () => {
      const pack = await loadPack(packId);
      const word = askableWords(pack).find((w) => w.target === heard);

      assert.ok(word);
      const typed = buildTypedListeningRound(pack, word);

      assert.ok(isRightAnswer(pack, typed, alike));

      for (let i = 0; i < 20; i++) {
        const picked = withWordChoices(pack, word, typed, "toTarget");
        // As PICK deals a word with ANSWER IN set to the base language (#839).
        const meanings = withWordChoices(
          pack,
          word,
          { ...typed, accepted: heardBases(pack, word) },
          "toBase",
        );

        assert.ok(!picked.options?.includes(alike), picked.options?.join());
        assert.ok(
          !meanings.options?.includes(meaning),
          meanings.options?.join(),
        );
      }
    });
  }
});

describe("startTypedListeningDraw: ANSWER IN the base language", () => {
  for (const pack of packs) {
    it(`${pack.meta.id}: TYPE takes any meaning of the word said, typed loosely as Word Strike takes them`, () => {
      const draw = startTypedListeningDraw(pack, {
        direction: "toTarget",
        difficulty: "hard",
        answerIn: "base",
      });

      for (const round of deal(draw, 30)) {
        const word = askableWords(pack).find((w) => w.id === round.itemId);

        assert.ok(word, round.itemId);
        assert.equal(round.answerLang.code, pack.meta.base.code);
        assert.equal(round.options, undefined);
        assert.equal(round.prompt.text, word.target);
        assert.equal(round.reveal.text, word.base[0]);

        for (const meaning of word.base) {
          assert.ok(
            isRightAnswer(pack, round, meaning),
            `${word.id}: ${meaning}`,
          );
          assert.ok(
            isRightAnswer(pack, round, ` ${meaning.toUpperCase()} `),
            `${word.id}: ${meaning} loosely`,
          );
        }

        assert.equal(round.promptKind, "toTarget");
      }
    });

    it(`${pack.meta.id}: PICK shows four meanings, the word's right and the others wrong`, () => {
      const draw = startTypedListeningDraw(pack, {
        direction: "toTarget",
        difficulty: "hard",
        answerBy: "pick",
        answerIn: "base",
      });

      for (const round of deal(draw, 30)) {
        const options = round.options ?? [];

        assert.equal(options.length, 4, round.promptId);
        assert.ok(options.includes(round.reveal.text), round.promptId);
        assert.ok(isRightAnswer(pack, round, round.reveal.text));
        assert.equal(
          options.filter((o) => isRightAnswer(pack, round, o)).length,
          1,
          round.promptId,
        );
      }
    });
  }
});

describe("startTypedListeningDraw: round time", () => {
  const pack = packs.find((p) => hasListeningSentences(p)) ?? packs[0];
  const fuseOf = (opts: Omit<MinigameOptions, "direction">) =>
    startTypedListeningDraw(pack, { direction: "toTarget", ...opts }).next()
      .fuse;

  it("plays each round at its answer's time, at the difficulty's", () => {
    assert.deepEqual(fuseOf({ difficulty: "easy", answerBy: "pick" }), {
      of: "words-pick",
      difficulty: "easy",
    });
    assert.deepEqual(fuseOf({ difficulty: "normal" }), {
      of: "words-type",
      difficulty: "normal",
    });
    assert.deepEqual(
      fuseOf({ difficulty: "hard", text: "sentences", answerBy: "build" }),
      { of: "sentences-build", difficulty: "hard" },
    );
    assert.deepEqual(fuseOf({ difficulty: "easy", text: "sentences" }), {
      of: "sentences-type",
      difficulty: "easy",
    });
  });

  it("gives sentences picked from four BUILD's time", () => {
    assert.deepEqual(
      fuseOf({ difficulty: "normal", text: "sentences", answerBy: "pick" }),
      { of: "sentences-build", difficulty: "normal" },
    );
  });
});

describe("startTypedListeningDraw: SENTENCES", () => {
  for (const pack of packs.filter((p) => hasListeningSentences(p))) {
    it(`${pack.meta.id}: PICK shows four sentences, the one said right and the others wrong`, () => {
      const draw = startTypedListeningDraw(pack, {
        direction: "toTarget",
        difficulty: "hard",
        text: "sentences",
        answerBy: "pick",
        // Sentences are always answered in the target language.
        answerIn: "base",
      });

      for (const round of deal(draw, 30)) {
        const options = round.options ?? [];

        assert.equal(round.promptKind, "gap");
        assert.equal(round.answerLang.code, pack.meta.target.code);
        assert.equal(options.length, 4, round.promptId);
        assert.equal(new Set(options).size, 4, round.promptId);
        assert.ok(options.includes(round.prompt.text), round.promptId);
        assert.ok(isRightAnswer(pack, round, round.prompt.text));
        assert.equal(
          options.filter((o) => isRightAnswer(pack, round, o)).length,
          1,
          round.promptId,
        );
      }
    });

    it(`${pack.meta.id}: BUILD shuffles the sentence's tiles; placed in its order it is right, in any other order wrong`, () => {
      const pool = askableGaps(pack).filter(isBuildable);
      const draw = startTypedListeningDraw(pack, {
        direction: "toTarget",
        difficulty: "hard",
        text: "sentences",
        answerBy: "build",
      });
      const rounds = deal(draw, pool.length);

      assert.equal(new Set(rounds.map((r) => r.promptId)).size, pool.length);

      for (const round of rounds) {
        const gap = pool.find((g) => g.id === round.promptId);
        const tiles = round.options ?? [];

        assert.ok(gap, round.promptId);
        assert.equal(round.promptKind, "gap");
        assert.equal(round.prompt.text, fullSentence(gap));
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
});

describe("typedListeningRules.sampleRound: round time", () => {
  const pack = packs.find((p) => hasListeningSentences(p)) ?? packs[0];
  const fuseOf = (opts: Omit<MinigameOptions, "direction">, of = pack) =>
    typedListeningRules.sampleRound(of, { direction: "toTarget", ...opts })
      .fuse;

  it("is the first round's time for the chips as they are, so the ready screen's beat matches", () => {
    assert.deepEqual(fuseOf({ difficulty: "easy", text: "sentences" }), {
      of: "sentences-type",
      difficulty: "easy",
    });
    assert.deepEqual(
      fuseOf({ difficulty: "hard", text: "sentences", answerBy: "build" }),
      { of: "sentences-build", difficulty: "hard" },
    );
    assert.deepEqual(fuseOf({ difficulty: "normal", answerBy: "pick" }), {
      of: "words-pick",
      difficulty: "normal",
    });
  });

  it("is typed words' with SENTENCES when the pack has no gap sentences", () => {
    assert.deepEqual(
      fuseOf({ difficulty: "easy", text: "sentences" }, { ...pack, gaps: [] }),
      { of: "words-type", difficulty: "easy" },
    );
  });
});

describe("typedListeningRules.sampleRound", () => {
  for (const pack of packs) {
    it(`${pack.meta.id}: the ready screen's round is answered in the language ANSWER IN names`, () => {
      const opts = { direction: "toTarget", difficulty: "normal" } as const;
      const base = typedListeningRules.sampleRound(pack, {
        ...opts,
        answerIn: "base",
      });
      const target = typedListeningRules.sampleRound(pack, opts);

      assert.equal(base.answerLang.code, pack.meta.base.code);
      assert.equal(target.answerLang.code, pack.meta.target.code);
      assert.equal(base.prompt.text, target.prompt.text);
    });
  }
});
