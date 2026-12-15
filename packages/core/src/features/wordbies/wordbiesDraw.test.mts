/**
 * Unit tests for Wordbies' draw (#785): Word Strike's rounds from the word
 * mix by WORDS FROM, its Wordbook words only from the difficulty's tiers.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { isRightAnswer } from "../../game/answer.ts";
import { promptCards } from "../../game/minigames/word-strike/wordStrikeRounds.ts";
import { askableWords, findItem, loadPack } from "../../packs/index.ts";
import { startWordbiesDraw } from "./wordbiesDraw.ts";

const es = await loadPack("es-en");
const opts = { direction: "toTarget", difficulty: "easy" } as const;
const tierOf = (itemId: string) => {
  const item = findItem(es, itemId);

  return item?.kind === "word" ? item.tier : 0;
};

describe("startWordbiesDraw", () => {
  it("at ALL WORDBOOK, deals Wordbook words only from the difficulty's tiers", () => {
    const book = [
      ...askableWords(es).filter((w) => w.tier === 3),
      ...askableWords(es).filter((w) => w.tier === 1),
    ]
      .slice(0, 80)
      .map((w) => w.id);
    const draw = startWordbiesDraw(es, {
      ...opts,
      mix: { book, wordsFrom: 100 },
    });
    const dealt = Array.from({ length: 40 }, () => draw.next().itemId);

    assert.ok(dealt.every((id) => tierOf(id) === 1));
  });

  it("draws a fresh word mix for each wave, its new words shuffled again", () => {
    const draw = startWordbiesDraw(es, {
      ...opts,
      mix: { book: [], wordsFrom: 0 },
    });
    const wave = () =>
      new Set(Array.from({ length: 40 }, () => draw.next().itemId));
    const first = wave();

    draw.nextWave();
    const second = wave();

    assert.ok([...second].some((id) => !first.has(id)));
  });

  it("without a word mix, a new wave carries on through the tier list's draw", () => {
    const draw = startWordbiesDraw(es, opts);
    // One pass through the tier list deals each prompt card once.
    const half = Math.floor(promptCards(es, opts).length / 2);
    const dealt = Array.from({ length: half }, () => draw.next().promptId);

    draw.nextWave();
    dealt.push(...Array.from({ length: half }, () => draw.next().promptId));

    assert.equal(new Set(dealt).size, dealt.length);
  });
});

describe("startWordbiesDraw with PICK", () => {
  for (const direction of ["toTarget", "toBase"] as const) {
    it(`${direction}: each Wordbie carries four answers in the answer language, its own right and three other words' wrong`, () => {
      const draw = startWordbiesDraw(es, {
        direction,
        difficulty: "hard",
        answerBy: "pick",
      });
      const shown = new Set(
        askableWords(es).flatMap((w) =>
          direction === "toTarget" ? [w.target] : [w.base[0]],
        ),
      );

      for (let i = 0; i < 40; i++) {
        const round = draw.next();
        const options = round.options ?? [];

        assert.equal(options.length, 4, round.promptId);
        assert.ok(
          options.every((o) => shown.has(o)),
          options.join(", "),
        );
        assert.equal(
          options.filter((o) => isRightAnswer(es, round, o)).length,
          1,
          round.promptId,
        );
      }
    });
  }

  it("deals no options when typed", () => {
    assert.equal(startWordbiesDraw(es, opts).next().options, undefined);
  });
});
