/**
 * Listening's typed rounds (#804): the word or sentence is spoken and the
 * player types what they heard, in the language. Plain functions with no
 * React, so they can be tested with `node --test`. Relative imports keep it
 * loadable there. The phone app still deals the four-option rounds in
 * `listeningRounds.ts` until it types too.
 */
import type { DanceFuse } from "../../../config/game.ts";
import { isWrongScript } from "../../../lib/script.ts";
import { askableWords, itemTier } from "../../../packs/index.ts";
import type {
  GapPrompt,
  LanguagePack,
  WordItem,
} from "../../../packs/types.ts";
import {
  answerLang,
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
import { drawWords } from "../shared/wordMix.ts";
import { closeSentenceChoices } from "./closeSentences.ts";
import {
  hasListeningSentences,
  heardBases,
  PREVIEW_MAX_CHARS,
  saidForms,
  withFuse,
} from "./listeningRounds.ts";

/**
 * What can be typed for a word heard: the written forms of every word said
 * the same, as the ear can't tell them apart, and their readings where they
 * are typed in the language's script (kana for a kanji word).
 */
function heardTargets(pack: LanguagePack, word: WordItem): string[] {
  const said = new Set(saidForms(word));
  const typed = askableWords(pack)
    .filter((w) => saidForms(w).some((form) => said.has(form)))
    .flatMap((w) => [
      w.target,
      ...(w.targetAlt ?? []),
      ...(w.reading && !isWrongScript(w.reading, pack.meta.target.script)
        ? [w.reading]
        : []),
    ]);

  return [...new Set(typed)];
}

/**
 * A word as Listening asks it: the target word spoken, typed back in the
 * language. It counts under base to target, as the player makes the word
 * rather than recognises its meaning, and shows the meaning once it is over.
 */
export function buildTypedListeningRound(
  pack: LanguagePack,
  word: WordItem,
): Round {
  const { target, base } = pack.meta;

  return {
    itemId: word.id,
    promptId: word.id,
    promptKind: "toTarget",
    tier: word.tier,
    prompt: targetText(target, word),
    translation: langText(base, word.base[0]),
    accepted: heardTargets(pack, word),
    reveal: targetText(target, word),
    answerLang: answerLang(target),
    spoken: true,
    ignores: "unheard",
  };
}

/**
 * A word as Dance-off asks it with ANSWER IN set to the base language
 * (#839): the target word spoken, answered with its meaning, any meaning of
 * a word said the same, matched as Word Strike matches meanings. It counts
 * under the same prompt kind as a word typed back, so word history keeps
 * one record whichever way it is answered.
 */
function buildListeningMeaningRound(pack: LanguagePack, word: WordItem): Round {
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
 * A gap sentence as Listening's SENTENCES asks it: spoken with its gap filled
 * in, typed back with any of its word orders. It counts under the gap prompt
 * kind of the item it tests, as Sentence building's rounds do.
 */
export function buildTypedListeningSentenceRound(
  pack: LanguagePack,
  gap: GapPrompt,
): Round {
  const { target, base } = pack.meta;
  const said = langText(target, fullSentence(gap));

  return {
    itemId: gap.tests,
    promptId: gap.id,
    promptKind: "gap",
    tier: itemTier(pack, gap.tests),
    prompt: said,
    translation: langText(base, gap.translation),
    accepted: [said.text, ...(gap.orders ?? [])],
    reveal: said,
    answerLang: answerLang(target),
    spoken: true,
    ignores: "unheard",
  };
}

/**
 * A sentence as Dance-off's BUILD asks it (#839): spoken, then built from
 * its shuffled tiles as Sentence building's are, any of its listed word
 * orders right.
 */
function buildListeningTilesRound(pack: LanguagePack, gap: GapPrompt): Round {
  const { options, edges, joined, accepted } = buildSentenceRound(
    pack,
    gap,
    true,
  );

  return {
    ...buildTypedListeningSentenceRound(pack, gap),
    accepted,
    options,
    edges,
    ...(joined && { joined }),
  };
}

/** A sentence as Dance-off's PICK asks it (#839): spoken, then picked from four, its wrong ones the same sentence with one word changed (#965). */
const pickedSentenceRound = (pack: LanguagePack, gap: GapPrompt): Round => ({
  ...buildTypedListeningSentenceRound(pack, gap),
  options: closeSentenceChoices(pack, gap, Math.random),
});

/** The card's and how-to's sample word: the pack's first short enough to fit the sample box, or its first. */
function sampleWord(pack: LanguagePack): WordItem {
  const words = askableWords(pack);

  return words.find((w) => w.target.length <= PREVIEW_MAX_CHARS) ?? words[0];
}

/** The card's and how-to's sample round: the sample word typed back. */
export const sampleTypedListeningRound = (pack: LanguagePack): Round =>
  buildTypedListeningRound(pack, sampleWord(pack));

/**
 * What Dance-off deals for these settings (#839): with SENTENCES the
 * difficulty's gap sentences, only the topic's or grammar point's with one
 * (#1004, #1005), and only
 * those short enough to build with BUILD (all of them when none are); none
 * when the pack has too few; and the time
 * each answer plays at (#858). A sentence picked from four reads four
 * sentences, so it gets BUILD's time.
 */
function dealOf(
  pack: LanguagePack,
  { text, answerBy, difficulty, topic, grammar }: MinigameOptions,
): { sentences: GapPrompt[]; fuse: DanceFuse } {
  const sentences =
    text === "sentences" && hasListeningSentences(pack)
      ? sentencePool(pack, difficulty, topic, grammar)
      : [];
  const buildable = sentences.filter(isBuildable);

  if (answerBy === "build" && buildable.length > 0) {
    return { sentences: buildable, fuse: "sentences-build" };
  }

  if (sentences.length > 0) {
    return {
      sentences,
      fuse: answerBy === "pick" ? "sentences-build" : "sentences-type",
    };
  }

  return { sentences, fuse: answerBy === "pick" ? "words-pick" : "words-type" };
}

/**
 * The difficulty's tiers in a shuffled draw order: its words (or the word
 * mix, and only the topic's with one, #593), or with
 * SENTENCES its gap sentences (words when it has none, or the pack too few),
 * each asked as ANSWER BY and ANSWER IN say (#839) and played at its answer's
 * time (`dealOf`). Sentences are always answered in the target language;
 * BUILD deals only the sentences short enough to build, and is typed when
 * there are none.
 */
export function startTypedListeningDraw(
  pack: LanguagePack,
  opts: MinigameOptions,
): RoundDraw {
  const { difficulty, answerBy } = opts;
  const { sentences, fuse } = dealOf(pack, opts);
  const timed = (round: Round) => withFuse(round, fuse, difficulty);

  if (sentences.length > 0) {
    return startGapDraw(sentences, (gap) => {
      if (answerBy === "pick") {
        return timed(pickedSentenceRound(pack, gap));
      }

      return timed(
        fuse === "sentences-build"
          ? buildListeningTilesRound(pack, gap)
          : buildTypedListeningSentenceRound(pack, gap),
      );
    });
  }

  const meaning = opts.answerIn === "base";

  return choiceDraw(
    drawWords(pack, difficulty, opts.mix, opts.topic),
    (word) => {
      const round = meaning
        ? buildListeningMeaningRound(pack, word)
        : buildTypedListeningRound(pack, word);

      return timed(
        answerBy === "pick"
          ? withWordChoices(pack, word, round, meaning ? "toBase" : "toTarget")
          : round,
      );
    },
  );
}

/** Listening's typed rules, the web app's: its sample round and its draw. */
export const typedListeningRules: RoundRules = {
  id: "listening",
  // The ready screen's round is answered in the language ANSWER IN names (#839),
  // at the time the first round will have, so the beat shown matches (#858).
  sampleRound: (pack, opts) =>
    withFuse(
      opts.answerIn === "base"
        ? buildListeningMeaningRound(pack, sampleWord(pack))
        : sampleTypedListeningRound(pack),
      dealOf(pack, opts).fuse,
      opts.difficulty,
    ),
  startDraw: startTypedListeningDraw,
};
