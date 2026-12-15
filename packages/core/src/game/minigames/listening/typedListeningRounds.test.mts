/**
 * Unit tests for Listening's typed rounds, run against the real packs.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { withoutSpacing } from "../../../features/story/lineAnswer.ts";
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
  }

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
