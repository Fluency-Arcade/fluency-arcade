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
import {
  askableGaps,
  askableWords,
  itemTier,
  listPacks,
  loadPack,
} from "../../../packs/index.ts";
import { isRightAnswer } from "../../answer.ts";
import { fullSentence } from "../sentence-building/sentenceBuildingRounds.ts";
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
        assert.equal(round.fuseGame, "sentence-building");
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
