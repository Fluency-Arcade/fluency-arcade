/**
 * Dance-off's rounds (#1250, the phone app's #1251): the difficulty sets how it is
 * played. EASY says a word and its meaning is picked from four; NORMAL
 * says a sentence and it is built from its tiles; HARD builds one said
 * only once. Plain functions with no React, so they can be tested with `node --test`.
 * Relative imports keep it loadable there.
 */
import type { DanceFuse } from "../../../config/game.ts";
import { drawWords } from "../../../features/arcade/arcadeWords.ts";
import { seededRandom } from "../../../lib/random.ts";
import { itemTier } from "../../../packs/index.ts";
import type {
  GapPrompt,
  LanguagePack,
  WordItem,
} from "../../../packs/types.ts";
import {
  type AnswerBy,
  answerLang,
  type Difficulty,
  langText,
  type MinigameOptions,
  type Round,
  type RoundDraw,
  type RoundRules,
  targetText,
} from "../../types.ts";
import { startGapDraw } from "../gap-guard/gapGuardRounds.ts";
import {
  choiceDraw,
  withWordChoices,
} from "../multiple-choice/multipleChoiceRounds.ts";
import {
  buildSentenceRound,
  fullSentence,
  isBuildable,
} from "../sentence-building/sentenceBuildingRounds.ts";
import { sentencePool } from "../shared/grammarGaps.ts";
import {
  hasListeningSentences,
  heardBases,
  sampleWord,
  withFuse,
} from "./listeningRounds.ts";

/**
 * How each difficulty plays (Matt, #1250): what is said, whether only once,
 * and at which difficulty's time. HARD keeps NORMAL's time: hearing it once
 * is hard enough.
 */
const DEALS = {
  easy: { sentences: false, once: false, time: "easy" },
  normal: { sentences: true, once: false, time: "normal" },
  hard: { sentences: true, once: true, time: "normal" },
} as const satisfies Record<
  Difficulty,
  { sentences: boolean; once: boolean; time: Difficulty }
>;

/**
 * A word as Dance-off's EASY asks it: the target word spoken, answered with
 * its meaning, any meaning of a word said the same. It counts under the same
 * prompt kind as a word typed back did, so word history keeps one record.
 */
function meaningRound(pack: LanguagePack, word: WordItem): Round {
  const { target, base } = pack.meta;

  return {
    itemId: word.id,
    promptId: word.id,
    promptKind: "toTarget",
    tier: word.tier,
    prompt: targetText(target, word),
    translation: langText(base, word.base[0]),
    accepted: heardBases(pack, word),
    reveal: langText(base, word.base[0]),
    answerLang: answerLang(base),
    spoken: true,
  };
}

/**
 * A sentence as Dance-off's NORMAL and HARD ask it: spoken, then built from
 * its shuffled tiles as Sentence building's are, any of its listed word
 * orders right. It counts under the gap prompt kind of the item it tests, as
 * Sentence building's rounds do.
 */
function tilesRound(
  pack: LanguagePack,
  gap: GapPrompt,
  random: boolean,
): Round {
  const { target, base } = pack.meta;
  const said = langText(target, fullSentence(gap));
  const { options, edges, joined, accepted } = buildSentenceRound(
    pack,
    gap,
    random,
  );

  return {
    itemId: gap.tests,
    promptId: gap.id,
    promptKind: "gap",
    tier: itemTier(pack, gap.tests),
    prompt: said,
    translation: langText(base, gap.translation),
    accepted,
    reveal: said,
    answerLang: answerLang(target),
    spoken: true,
    ignores: "unheard",
    options,
    edges,
    ...(joined && { joined }),
  };
}

/**
 * The sentences a difficulty builds: those short enough to build from the
 * pool `sentencePool` gives (the difficulty's, a grammar point's, or an
 * arcade run's from the Wordbook, #1247). None at EASY, or where the pack
 * has too few or none short enough: those play EASY's words.
 */
function sentencesAt(pack: LanguagePack, opts: MinigameOptions): GapPrompt[] {
  return DEALS[opts.difficulty].sentences && hasListeningSentences(pack)
    ? sentencePool(pack, opts, isBuildable)
    : [];
}

/**
 * What a difficulty deals: its sentences (none where it plays words), and
 * each sentence or word as a round, at its answer's time (#858).
 */
function dealOf(pack: LanguagePack, opts: MinigameOptions) {
  const { once, time } = DEALS[opts.difficulty];
  const dealt = (round: Round, fuse: DanceFuse): Round => ({
    ...withFuse(round, fuse, time),
    ...(once && { saidOnce: true }),
  });

  return {
    sentences: sentencesAt(pack, opts),
    sentence: (gap: GapPrompt, random: boolean) =>
      dealt(tilesRound(pack, gap, random), "sentences-build"),
    word: (word: WordItem, random: () => number) =>
      dealt(
        withWordChoices(pack, word, meaningRound(pack, word), "toBase", random),
        "words-pick",
      ),
  };
}

/** A shuffled draw of Dance-off's rounds at the difficulty. */
function startDanceOffDraw(
  pack: LanguagePack,
  opts: MinigameOptions,
): RoundDraw {
  const deal = dealOf(pack, opts);

  return deal.sentences.length > 0
    ? startGapDraw(deal.sentences, (gap) => deal.sentence(gap, true))
    : choiceDraw(drawWords(pack, opts), (word) => deal.word(word, Math.random));
}

/**
 * Dance-off's rules, in both apps. The ready screen's round is played as the
 * first round will be, the same every call (its first sentence in order, or
 * the sample word with its four drawn the same way), so the answer row and
 * the beat it shows match the difficulty as it is stepped.
 */
export const danceOffRules: RoundRules = {
  id: "listening",
  sampleRound: (pack, opts) => {
    const deal = dealOf(pack, opts);

    return deal.sentences.length > 0
      ? deal.sentence(deal.sentences[0], false)
      : deal.word(sampleWord(pack), seededRandom("dance-off:sample"));
  },
  startDraw: startDanceOffDraw,
};

/** How a run at these settings is answered, kept with its saved game (#1210): its sentences built, its words picked. */
export const danceAnswerBy = (
  pack: LanguagePack,
  opts: MinigameOptions,
): AnswerBy => (sentencesAt(pack, opts).length > 0 ? "build" : "pick");

/** HOW TO PLAY's three steps at these settings, by message key: what is said (once at HARD), and how it is answered. */
export function danceHowToSteps(pack: LanguagePack, opts: MinigameOptions) {
  const built = sentencesAt(pack, opts).length > 0;
  const heard = built
    ? (["danceOff.howTo.sentence", "danceOff.howTo.sentenceOnce"] as const)
    : (["danceOff.howTo.word", "danceOff.howTo.wordOnce"] as const);

  return [
    heard[DEALS[opts.difficulty].once ? 1 : 0],
    built ? "danceOff.howTo.build" : "listening.meaningPicksLabel",
    "minigameInfo.listening.steps.2",
  ] as const;
}
