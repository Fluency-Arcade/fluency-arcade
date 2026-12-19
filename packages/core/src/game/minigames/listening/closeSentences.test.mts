/**
 * Unit tests for Dance-off's close wrong sentences (#965), run against the
 * real packs.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { withoutUnheard } from "../../../features/story/lineAnswer.ts";
import { seededRandom } from "../../../lib/random.ts";
import { askableGaps, listPacks, loadPack } from "../../../packs/index.ts";
import {
  GAP_MARKER,
  type GapPrompt,
  type LanguagePack,
} from "../../../packs/types.ts";
import {
  fullSentence,
  sentenceWords,
} from "../sentence-building/sentenceBuildingRounds.ts";
import { closeSentenceChoices } from "./closeSentences.ts";

const packs = await Promise.all(listPacks().map((m) => loadPack(m.id)));

/** A sentence without case, spacing and the punctuation you can't hear, accents kept, written out apart from the code under test. */
const fold = (text: string) => withoutUnheard(text).toLowerCase();

const filled = (gap: GapPrompt, filler: string) =>
  gap.sentence.split(GAP_MARKER).join(filler);

/** The right sentence and its word orders, folded: never a wrong option. */
const saidKeys = (gap: GapPrompt) =>
  new Set([fullSentence(gap), ...(gap.orders ?? [])].map(fold));

/** The gap's own wrong fillers, filled in, that aren't the sentence said. */
function ownVariants(gap: GapPrompt): string[] {
  const said = saidKeys(gap);

  return gap.options
    .filter((o) => o !== gap.answer)
    .map((o) => filled(gap, o))
    .filter((s) => !said.has(fold(s)));
}

const startsUpper = (text: string) => /^\P{L}*\p{Lu}/u.test(text);
const elided = (text: string) => /['’]$/u.test(text);

/**
 * The fillers of other gaps testing the same item, filled in, that aren't
 * the sentence said or an own variant: elided only where the answer is, and
 * capitalised only where the answer is.
 */
function siblingVariants(pack: LanguagePack, gap: GapPrompt): string[] {
  const taken = new Set([...saidKeys(gap), ...ownVariants(gap).map(fold)]);
  const fillers = askableGaps(pack)
    .filter((g) => g.tests === gap.tests && g.id !== gap.id)
    .flatMap((g) => g.options)
    .filter((f) => elided(f) === elided(gap.answer))
    .map((f) =>
      startsUpper(gap.answer)
        ? f.charAt(0).toUpperCase() + f.slice(1)
        : f.charAt(0).toLowerCase() + f.slice(1),
    );

  return [...new Set(fillers.map((f) => filled(gap, f)))].filter(
    (s) => !taken.has(fold(s)),
  );
}

/** How many of the right sentence's words another sentence shares. */
function sharedWords(gap: GapPrompt, other: GapPrompt) {
  const words = new Set(sentenceWords(gap).map((w) => fold(w)));
  const theirs = new Set(sentenceWords(other).map((w) => fold(w)));

  return [...theirs].filter((w) => words.has(w)).length;
}

describe("closeSentenceChoices", () => {
  for (const pack of packs) {
    const gaps = askableGaps(pack);

    it(`${pack.meta.id}: every gap gets four distinct options, the right sentence once, never an order of it`, () => {
      for (const gap of gaps) {
        const random = seededRandom(gap.id);
        const options = closeSentenceChoices(pack, gap, random);
        const said = saidKeys(gap);
        const wrong = options.filter((o) => o !== fullSentence(gap));

        assert.equal(options.length, 4, gap.id);
        assert.equal(
          new Set(options.map((o) => fold(o))).size,
          4,
          `${gap.id}: ${options.join(" / ")}`,
        );
        assert.equal(wrong.length, 3, gap.id);
        assert.ok(
          wrong.every((o) => !said.has(fold(o))),
          `${gap.id}: ${options.join(" / ")}`,
        );
      }
    });

    it(`${pack.meta.id}: no option beyond the gap's own fillers gives itself away by sight: its first letter's case and its elision are the right one's`, () => {
      const elidedBeforeSpace = (text: string) => /['’] /u.test(text);

      for (const gap of gaps) {
        const right = fullSentence(gap);
        const own = ownVariants(gap);
        const options = closeSentenceChoices(pack, gap, seededRandom(gap.id));

        for (const option of options.filter((o) => !own.includes(o))) {
          assert.equal(
            startsUpper(option),
            startsUpper(right),
            `${gap.id}: ${option}`,
          );
          assert.ok(
            !elidedBeforeSpace(option) || elidedBeforeSpace(right),
            `${gap.id}: ${option}`,
          );
        }
      }
    });

    it(`${pack.meta.id}: a gap's own wrong fillers come first, filled in`, () => {
      for (const gap of gaps) {
        const options = closeSentenceChoices(pack, gap, seededRandom(gap.id));

        for (const variant of ownVariants(gap)) {
          assert.ok(options.includes(variant), `${gap.id}: ${variant}`);
        }
      }
    });

    it(`${pack.meta.id}: a gap with a sibling testing the same item gets a sibling filler before another sentence`, () => {
      for (const gap of gaps) {
        const siblings = siblingVariants(pack, gap);

        if (siblings.length === 0 || ownVariants(gap).length > 2) {
          continue;
        }

        const options = closeSentenceChoices(pack, gap, seededRandom(gap.id));

        assert.ok(
          options.some((o) => siblings.includes(o)),
          `${gap.id}: ${options.join(" / ")}`,
        );
      }
    });

    it(`${pack.meta.id}: other sentences fill in only when the fillers can't give three, sharing the most words`, () => {
      for (const gap of gaps) {
        const variants = new Set([
          ...ownVariants(gap),
          ...siblingVariants(pack, gap),
        ]);
        const options = closeSentenceChoices(pack, gap, seededRandom(gap.id));
        const others = options.filter(
          (o) => o !== fullSentence(gap) && !variants.has(o),
        );

        assert.equal(
          others.length,
          Math.max(0, 3 - variants.size),
          `${gap.id}: ${options.join(" / ")}`,
        );

        if (others.length === 0) {
          continue;
        }

        const taken = new Set([...saidKeys(gap), ...[...variants].map(fold)]);
        const eligible = gaps.filter((g) => !taken.has(fold(fullSentence(g))));
        const best = Math.max(...eligible.map((g) => sharedWords(gap, g)));
        const shared = others.map((o) => {
          const other = eligible.find((g) => fullSentence(g) === o);

          assert.ok(other, `${gap.id}: ${o}`);

          return sharedWords(gap, other);
        });

        assert.equal(Math.max(...shared), best, gap.id);
      }
    });
  }
});
