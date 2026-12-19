/**
 * Dance-off's close wrong sentences (#965): a sentence picked from four is
 * dealt the same sentence with one word or ending changed, so it can't be
 * picked from a single word caught. Plain functions with no React, so they
 * can be tested with `node --test`. Relative imports keep it loadable there.
 */
import { RULES } from "../../../config/game.ts";
import { withoutUnheard } from "../../../features/story/lineAnswer.ts";
import { shuffle } from "../../../lib/random.ts";
import { askableGaps, itemTier } from "../../../packs/index.ts";
import {
  GAP_MARKER,
  type GapPrompt,
  type LanguagePack,
} from "../../../packs/types.ts";
import {
  fullSentence,
  sentenceWords,
} from "../sentence-building/sentenceBuildingRounds.ts";

/**
 * A sentence as its options are told apart: without case, spacing and the
 * punctuation you can't hear, but with its accents and articles, so fillers
 * that differ only by an accent (compro, compró) both show.
 */
const heardKey = (text: string): string => withoutUnheard(text).toLowerCase();

/** The gap sentence with `filler` in its gap. */
const filledWith = (gap: GapPrompt, filler: string): string =>
  gap.sentence.replace(GAP_MARKER, () => filler);

/**
 * The pack's other sentences, closest first: most words shared with the
 * right one (as heard), then nearest tier, then at random by `random`.
 */
function nearestSentences(
  pack: LanguagePack,
  gap: GapPrompt,
  random: () => number,
): string[] {
  const words = new Set(sentenceWords(gap).map((w) => heardKey(w)));
  const tier = itemTier(pack, gap.tests);
  const ranked = shuffle(askableGaps(pack), random).map((g) => ({
    sentence: fullSentence(g),
    shared: new Set(
      sentenceWords(g)
        .map((w) => heardKey(w))
        .filter((w) => words.has(w)),
    ).size,
    distance: Math.abs(itemTier(pack, g.tests) - tier),
  }));

  return ranked
    .sort((a, b) => b.shared - a.shared || a.distance - b.distance)
    .map((r) => r.sentence);
}

/**
 * Close wrong options for a sentence, in order of preference: the sentence
 * with its gap's own wrong fillers; then with a filler of another gap that
 * tests the same item, at random by `random`; then, only when those can't
 * give three, the pack's other sentences `nearestSentences` ranks first.
 * Never the right sentence or one of its word orders, and no two that read
 * the same by ear and the pack's matching.
 */
function closeWrongSentences(
  pack: LanguagePack,
  gap: GapPrompt,
  random: () => number,
): string[] {
  const own = gap.options
    .filter((o) => o !== gap.answer)
    .map((o) => filledWith(gap, o));
  const siblingFillers = askableGaps(pack)
    .filter((g) => g.tests === gap.tests && g.id !== gap.id)
    .flatMap((g) => g.options);
  const siblings = shuffle([...new Set(siblingFillers)], random).map((f) =>
    filledWith(gap, f),
  );
  const taken = new Set(
    [fullSentence(gap), ...(gap.orders ?? [])].map((s) => heardKey(s)),
  );
  const wrong: string[] = [];
  const wanted = RULES.choiceOptions - 1;

  const take = (candidates: readonly string[]) => {
    for (const candidate of candidates) {
      const key = heardKey(candidate);

      if (wrong.length === wanted) {
        return;
      }

      if (!taken.has(key)) {
        taken.add(key);
        wrong.push(candidate);
      }
    }
  };

  take(own);
  take(siblings);

  if (wrong.length < wanted) {
    take(nearestSentences(pack, gap, random));
  }

  return wrong;
}

/** A sentence's four options for Dance-off's PICK: the right one and its close wrong ones, shuffled by `random`. */
export const closeSentenceChoices = (
  pack: LanguagePack,
  gap: GapPrompt,
  random: () => number,
): string[] =>
  shuffle(
    [fullSentence(gap), ...closeWrongSentences(pack, gap, random)],
    random,
  );
