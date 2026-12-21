/**
 * What Listening's rounds share (`typedListeningRounds.ts` deals them):
 * plain functions with no React, so they can be tested with `node --test`.
 * Relative imports keep it loadable there.
 */
import { type DanceFuse, RULES } from "../../../config/game.ts";
import { withoutClarifier } from "../../../lib/matching.ts";
import { askableGaps, askableWords } from "../../../packs/index.ts";
import type { LanguagePack, WordItem } from "../../../packs/types.ts";
import type { Difficulty, Round } from "../../types.ts";

/**
 * A word's target forms as they are said, its reading too: 花 and 鼻 are both
 * read はな, so the ear can't tell them apart. A clarifier, "bat (animal)", is
 * not read out.
 */
export const saidForms = (word: WordItem) =>
  [
    word.target,
    ...(word.targetAlt ?? []),
    ...(word.reading ? [word.reading] : []),
  ].map(withoutClarifier);

/**
 * The meanings of every word that sounds like this one: "bat (animal)" and
 * "bat (sports)", or 花 (flower) and 鼻 (nose), can't be told apart by ear,
 * so either meaning is right.
 */
export function heardBases(pack: LanguagePack, word: WordItem): string[] {
  const said = new Set(saidForms(word));
  const bases = askableWords(pack)
    .filter((w) => saidForms(w).some((form) => said.has(form)))
    .flatMap((w) => w.base);

  return [...new Set(bases)];
}

/** The longest sample word the card's preview and the how-to show, so it fits their sample box. */
export const PREVIEW_MAX_CHARS = 7;

/** Whether the pack has sentences enough for SENTENCES: four different translations, so a round has its four meanings. */
export const hasListeningSentences = (pack: LanguagePack): boolean =>
  new Set(askableGaps(pack).map((g) => g.translation)).size >=
  RULES.choiceOptions;

/** A round played at one of Dance-off's answer times, at this difficulty's (#858). */
export const withFuse = (
  round: Round,
  of: DanceFuse,
  difficulty: Difficulty,
): Round => ({ ...round, fuse: { of, difficulty } });
