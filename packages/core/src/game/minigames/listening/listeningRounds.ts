/**
 * Listening's rounds: plain functions with no React, so they can be tested
 * with `node --test`. Relative imports keep it loadable there.
 */
import { type DanceFuse, RULES } from "../../../config/game.ts";
import { withoutClarifier } from "../../../lib/matching.ts";
import { shuffle } from "../../../lib/random.ts";
import { askableGaps, askableWords, itemTier } from "../../../packs/index.ts";
import type {
  GapPrompt,
  LanguagePack,
  WordItem,
} from "../../../packs/types.ts";
import {
  answerLang,
  type Difficulty,
  langText,
  type MinigameOptions,
  type Round,
  type RoundDraw,
  type RoundRules,
} from "../../types.ts";
import { gapPool, startGapDraw } from "../gap-guard/gapGuardRounds.ts";
import {
  choiceDraw,
  choiceRound,
} from "../multiple-choice/multipleChoiceRounds.ts";
import { fullSentence } from "../sentence-building/sentenceBuildingRounds.ts";
import { drawWords } from "../shared/wordMix.ts";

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

/**
 * A word as Listening asks it: the target word spoken, its meaning picked
 * from four options dealt as Multiple choice deals them (target → base). The
 * wrong options and their order follow `random`: pack order, right first,
 * when null (the sample).
 */
export function buildListeningRound(
  pack: LanguagePack,
  word: WordItem,
  random: (() => number) | null,
  fits: (text: string) => boolean = () => true,
): Round {
  return {
    ...choiceRound(pack, word, "toBase", random, fits, heardBases(pack, word)),
    spoken: true,
  };
}

/**
 * The wrong options for a sentence, as `shown` shows a sentence (its
 * translation, or the sentence itself): other gap sentences', nearest tier
 * first, random within a tier by `random`. Never the right one again, a
 * sentence that sounds the same or is one of its other word orders (right
 * by ear), or the same text twice.
 */
function sentenceDistractors(
  pack: LanguagePack,
  gap: GapPrompt,
  random: () => number,
  shown: (g: GapPrompt) => string,
): string[] {
  const said = [fullSentence(gap), ...(gap.orders ?? [])];
  const tier = itemTier(pack, gap.tests);
  const near = shuffle(
    askableGaps(pack).filter((g) => !said.includes(fullSentence(g))),
    random,
  ).sort(
    (a, b) =>
      Math.abs(itemTier(pack, a.tests) - tier) -
      Math.abs(itemTier(pack, b.tests) - tier),
  );
  const picked = new Set([shown(gap)]);

  for (const candidate of near) {
    if (picked.size === RULES.choiceOptions) {
      break;
    }

    picked.add(shown(candidate));
  }

  picked.delete(shown(gap));

  return [...picked];
}

/** A sentence's right option, as `shown` shows it, and its wrong ones, shuffled by `random`. */
export const sentenceChoices = (
  pack: LanguagePack,
  gap: GapPrompt,
  random: () => number,
  shown: (g: GapPrompt) => string,
): string[] =>
  shuffle(
    [shown(gap), ...sentenceDistractors(pack, gap, random, shown)],
    random,
  );

/**
 * A gap sentence as Listening's SENTENCES asks it: the sentence spoken with
 * its gap filled in, its translation picked from four. It counts under the
 * gap prompt kind of the item it tests, as Sentence building's rounds do.
 */
export function buildListeningSentenceRound(
  pack: LanguagePack,
  gap: GapPrompt,
  random: () => number,
): Round {
  const { target, base } = pack.meta;

  return {
    itemId: gap.tests,
    promptId: gap.id,
    promptKind: "gap",
    tier: itemTier(pack, gap.tests),
    prompt: langText(target, fullSentence(gap)),
    accepted: [gap.translation],
    reveal: langText(base, gap.translation),
    answerLang: answerLang(base),
    options: sentenceChoices(pack, gap, random, (g) => g.translation),
    spoken: true,
  };
}

/** The longest meaning the card's preview shows, so each of its four chips stays on one line. */
export const PREVIEW_MAX_CHARS = 7;

/**
 * The card's and how-to's sample: the pack's first word with a short meaning,
 * dealt only short wrong options, in the pack's order; the first word if the
 * pack has too few short ones.
 */
export function sampleListeningRound(pack: LanguagePack): Round {
  const fits = (text: string) => text.length <= PREVIEW_MAX_CHARS;
  const words = askableWords(pack);

  for (const word of words) {
    if (fits(word.base[0])) {
      const round = buildListeningRound(pack, word, null, fits);

      if (round.options?.length === RULES.choiceOptions) {
        return round;
      }
    }
  }

  return buildListeningRound(pack, words[0], null);
}

/** Whether the pack has sentences enough for SENTENCES: four different translations, so a round has its four meanings. */
export const hasListeningSentences = (pack: LanguagePack): boolean =>
  new Set(askableGaps(pack).map((g) => g.translation)).size >=
  RULES.choiceOptions;

/** The gap sentences SENTENCES deals at the difficulty: none with WORDS, or when the pack has too few. */
const sentencesOf = (pack: LanguagePack, opts: MinigameOptions) =>
  opts.text === "sentences" && hasListeningSentences(pack)
    ? gapPool(pack, opts.difficulty)
    : [];

/**
 * The difficulty's tiers in a shuffled draw order: its words (or the word
 * mix), or with SENTENCES its gap sentences (words when it has none, or the
 * pack too few).
 */
export function startListeningDraw(
  pack: LanguagePack,
  opts: MinigameOptions,
): RoundDraw {
  const sentences = sentencesOf(pack, opts);

  if (sentences.length > 0) {
    return startGapDraw(sentences, (gap) =>
      withFuse(
        buildListeningSentenceRound(pack, gap, Math.random),
        "sentences-build",
        opts.difficulty,
      ),
    );
  }

  return choiceDraw(
    drawWords(pack, opts.difficulty, opts.mix, opts.topic),
    (word) =>
      withFuse(
        buildListeningRound(pack, word, Math.random),
        "words-pick",
        opts.difficulty,
      ),
  );
}

/** A round played at one of Dance-off's answer times, at this difficulty's (#858). */
export const withFuse = (
  round: Round,
  of: DanceFuse,
  difficulty: Difficulty,
): Round => ({ ...round, fuse: { of, difficulty } });

/** Listening's rules, the same in every app: its sample round and its draw. */
export const listeningRules: RoundRules = {
  id: "listening",
  // At the time the first round will have (#858): picked from four, a sentence
  // reads four sentences, so it gets Dance-off's BUILD time.
  sampleRound: (pack, opts) =>
    withFuse(
      sampleListeningRound(pack),
      sentencesOf(pack, opts).length > 0 ? "sentences-build" : "words-pick",
      opts.difficulty,
    ),
  startDraw: startListeningDraw,
};
