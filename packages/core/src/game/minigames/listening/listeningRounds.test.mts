/**
 * Unit tests for Listening's rounds, run against the real packs.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { RULES } from "../../../config/game.ts";
import { isAcceptedAnswer, normalizeAnswer } from "../../../lib/matching.ts";
import {
  askableGaps,
  askableWords,
  itemTier,
  listPacks,
  loadPack,
} from "../../../packs/index.ts";
import type { MinigameOptions } from "../../types.ts";
import { fullSentence } from "../sentence-building/sentenceBuildingRounds.ts";
import { offeredGrammar } from "../shared/grammarGaps.ts";
import {
  buildListeningRound,
  buildListeningSentenceRound,
  hasListeningSentences,
  listeningRules,
  PREVIEW_MAX_CHARS,
  sampleListeningRound,
  startListeningDraw,
} from "./listeningRounds.ts";

const packs = await Promise.all(listPacks().map((m) => loadPack(m.id)));

describe("buildListeningRound", () => {
  it("takes every meaning of a word that sounds the same, as context can't be heard", async () => {
    const pack = await loadPack("en-ko");
    const bat = askableWords(pack).find((w) => w.target === "bat (animal)");

    assert.ok(bat);
    const round = buildListeningRound(pack, bat, null);

    assert.ok(round.accepted.includes("박쥐"));
    assert.ok(round.accepted.includes("방망이"));
    assert.equal(round.options?.includes("방망이"), false);
  });

  for (const pack of packs) {
    it(`${pack.meta.id}: speaks the target word and deals four distinct meanings, one right`, () => {
      for (const word of askableWords(pack)) {
        const round = buildListeningRound(pack, word, Math.random);
        const options = round.options ?? [];
        const lang = round.answerLang.code;

        assert.equal(round.spoken, true);
        assert.equal(round.promptKind, "toBase");
        assert.equal(round.prompt.text, word.target);
        assert.equal(round.prompt.lang, pack.meta.target.code);
        assert.equal(lang, pack.meta.base.code);
        assert.equal(options.length, RULES.choiceOptions, word.id);
        assert.equal(
          new Set(options.map((o) => normalizeAnswer(o, pack.matching, lang)))
            .size,
          options.length,
          `${word.id}: duplicate option`,
        );
        assert.deepEqual(
          options.filter((o) =>
            isAcceptedAnswer(o, round.accepted, pack.matching, lang),
          ),
          [round.reveal.text],
          `${word.id}: a second right option`,
        );
      }
    });
  }
});

describe("buildListeningSentenceRound", () => {
  for (const pack of packs.filter((p) => askableGaps(p).length > 0)) {
    it(`${pack.meta.id}: speaks the filled sentence and deals its translation with three other sentences' translations`, () => {
      for (const gap of askableGaps(pack)) {
        const round = buildListeningSentenceRound(pack, gap, Math.random);
        const options = round.options ?? [];

        assert.equal(round.spoken, true);
        assert.equal(round.promptKind, "gap");
        assert.equal(round.itemId, gap.tests);
        assert.equal(round.promptId, gap.id);
        assert.equal(round.tier, itemTier(pack, gap.tests));
        assert.equal(round.prompt.text, fullSentence(gap));
        assert.equal(round.prompt.lang, pack.meta.target.code);
        assert.equal(round.answerLang.code, pack.meta.base.code);
        assert.equal(round.reveal.text, gap.translation);
        assert.equal(options.length, RULES.choiceOptions, gap.id);
        assert.equal(new Set(options).size, options.length, gap.id);
        assert.deepEqual(
          options.filter((o) => o === gap.translation),
          [gap.translation],
        );
        assert.ok(
          options.every((o) =>
            askableGaps(pack).some((g) => g.translation === o),
          ),
          `${gap.id}: an option that is no sentence's translation`,
        );
      }
    });
  }

  it("never offers the translation of another sentence that sounds the same", async () => {
    const pack = await loadPack("es-en");
    const [gap, ...rest] = askableGaps(pack);
    const twin = { ...gap, id: "twin", translation: "A twin's meaning." };
    const round = buildListeningSentenceRound(
      { ...pack, gaps: [gap, twin, ...rest] },
      gap,
      Math.random,
    );

    assert.equal(round.options?.includes("A twin's meaning."), false);
  });

  it("deals the nearest tiers' sentences first", async () => {
    const pack = await loadPack("ko-en");
    const gap = askableGaps(pack).find((g) => itemTier(pack, g.tests) === 1);

    assert.ok(gap);
    const round = buildListeningSentenceRound(pack, gap, Math.random);
    const easy = askableGaps(pack).filter((g) => itemTier(pack, g.tests) === 1);

    const easyMeanings = new Set(easy.map((g) => g.translation));

    assert.ok(easyMeanings.size >= RULES.choiceOptions);
    assert.ok((round.options ?? []).every((o) => easyMeanings.has(o)));
  });
});

describe("startListeningDraw", () => {
  const pack = packs[0];

  it("deals the difficulty's tiers without repeats, always hearing the target word", () => {
    const draw = startListeningDraw(pack, {
      direction: "toTarget",
      difficulty: "easy",
    });
    const dealt = Array.from({ length: 30 }, () => draw.next());

    assert.equal(new Set(dealt.map((r) => r.itemId)).size, 30);
    assert.ok(dealt.every((r) => r.tier === 1));
    assert.ok(dealt.every((r) => r.promptKind === "toBase" && r.spoken));
  });

  it("plays words at picked words' time and sentences at built sentences', at the difficulty's", () => {
    const fuseOf = (opts: Omit<MinigameOptions, "direction">) =>
      startListeningDraw(pack, { direction: "toTarget", ...opts }).next().fuse;

    assert.deepEqual(fuseOf({ difficulty: "hard" }), {
      of: "words-pick",
      difficulty: "hard",
    });
    assert.deepEqual(fuseOf({ difficulty: "easy", text: "sentences" }), {
      of: "sentences-build",
      difficulty: "easy",
    });
  });

  it("works missed items in early", () => {
    const missed = askableWords(pack)
      .filter((w) => w.tier === 1)
      .slice(0, 3)
      .map((w) => w.id);
    const draw = startListeningDraw(pack, {
      direction: "toTarget",
      difficulty: "easy",
    });

    draw.workIn(missed);
    const first = Array.from({ length: 9 }, () => draw.next().itemId);

    assert.ok(missed.every((id) => first.includes(id)));
  });
});

describe("startListeningDraw for SENTENCES", () => {
  const pack = packs[0];
  const sentences = {
    direction: "toTarget",
    difficulty: "easy",
    text: "sentences",
  } as const;

  it("deals the difficulty's gap sentences without repeats, each spoken", () => {
    const easy = askableGaps(pack).filter((g) => itemTier(pack, g.tests) === 1);
    const draw = startListeningDraw(pack, sentences);
    const dealt = easy.map(() => draw.next());

    assert.equal(new Set(dealt.map((r) => r.promptId)).size, easy.length);
    assert.ok(dealt.every((r) => r.tier === 1));
    assert.ok(dealt.every((r) => r.promptKind === "gap" && r.spoken));
  });

  it("works due items in early", () => {
    const due = askableGaps(pack)
      .filter((g) => itemTier(pack, g.tests) === 1)
      .slice(-2)
      .map((g) => g.tests);
    const draw = startListeningDraw(pack, sentences);

    draw.workIn(due);
    const first = Array.from({ length: 6 }, () => draw.next().itemId);

    assert.ok(due.every((id) => first.includes(id)));
  });

  it("deals only a grammar point's sentences with one (#1005), its tier aside", () => {
    for (const point of offeredGrammar(pack)) {
      const draw = startListeningDraw(pack, {
        ...sentences,
        grammar: point.id,
      });
      const dealt = Array.from({ length: 10 }, () => draw.next());

      assert.ok(
        dealt.every((r) => r.itemId === point.id),
        point.id,
      );
    }
  });

  it("deals words when the difficulty has no gap sentences", () => {
    const round = startListeningDraw({ ...pack, gaps: [] }, sentences).next();

    assert.equal(round.promptKind, "toBase");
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

describe("sampleListeningRound", () => {
  for (const pack of packs) {
    it(`${pack.meta.id}: shows four short meanings, so each fits its card chip on one line`, () => {
      const round = sampleListeningRound(pack);
      const options = round.options ?? [];

      assert.equal(options.length, RULES.choiceOptions);
      assert.ok(
        options.every((o) => o.length <= PREVIEW_MAX_CHARS),
        options.join(" | "),
      );
      assert.deepEqual(
        sampleListeningRound(pack),
        round,
        "not the same each time",
      );
    });
  }
});

describe("Listening's rules", () => {
  it("is Listening, with its sample round and its draw", () => {
    const pack = packs[0];
    const opts = { direction: "toTarget", difficulty: "easy" } as const;

    assert.equal(listeningRules.id, "listening");
    assert.deepEqual(listeningRules.sampleRound(pack, opts), {
      ...sampleListeningRound(pack),
      fuse: { of: "words-pick", difficulty: "easy" },
    });
    assert.equal(listeningRules.startDraw(pack, opts).next().spoken, true);
  });
});
