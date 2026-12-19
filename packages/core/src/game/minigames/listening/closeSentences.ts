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

/** Whether a filler is elided onto the next word, as French's l' is. */
const isElided = (filler: string): boolean => /['’]$/u.test(filler);

/**
 * Another gap's filler as it fits this gap: its first letter in the case the
 * answer's has, as the start of a sentence or the middle of one, and none
 * when it is elided where the answer isn't, or the other way round (l' chat,
 * Laécole). A filler that shows where it came from gives the right option
 * away by sight.
 */
function fittedFiller(gap: GapPrompt, filler: string): string[] {
  if (isElided(filler) !== isElided(gap.answer)) {
    return [];
  }

  const upper = gap.answer.charAt(0) !== gap.answer.charAt(0).toLowerCase();
  const first = filler.charAt(0);

  return [
    (upper ? first.toUpperCase() : first.toLowerCase()) + filler.slice(1),
  ];
}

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
  const siblings = shuffle(
    [...new Set(siblingFillers.flatMap((f) => fittedFiller(gap, f)))],
    random,
  ).map((f) => filledWith(gap, f));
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
