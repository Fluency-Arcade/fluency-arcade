/**
 * Listening's typed rounds (#804): the word or sentence is spoken and the
 * player types what they heard, in the language. Plain functions with no
 * React, so they can be tested with `node --test`. Relative imports keep it
 * loadable there. The phone app still deals the four-option rounds in
 * `listeningRounds.ts` until it types too.
 */
import { MAX_TIER } from "../../../config/game.ts";
import { isWrongScript } from "../../../lib/script.ts";
import { askableWords, itemTier, wordsUpToTier } from "../../../packs/index.ts";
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
import { gapPool, startGapDraw } from "../gap-guard/gapGuardRounds.ts";
import { choiceDraw } from "../multiple-choice/multipleChoiceRounds.ts";
import { fullSentence } from "../sentence-building/sentenceBuildingRounds.ts";
import {
  hasListeningSentences,
  PREVIEW_MAX_CHARS,
  saidForms,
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
    ignoresSpacing: true,
  };
}

/**
 * A gap sentence as Listening's SENTENCES asks it: spoken with its gap filled
 * in, typed back with any of its word orders. It counts under the gap prompt
 * kind of the item it tests, as Sentence building's rounds do, and plays at
 * Sentence building's fuse.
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
    ignoresSpacing: true,
    fuseGame: "sentence-building",
  };
}

/** The card's and how-to's sample: the pack's first word short enough to fit the sample box, or its first word. */
export function sampleTypedListeningRound(pack: LanguagePack): Round {
  const words = askableWords(pack);
  const word =
    words.find((w) => w.target.length <= PREVIEW_MAX_CHARS) ?? words[0];

  return buildTypedListeningRound(pack, word);
}

/**
 * The difficulty's tiers in a shuffled draw order: its words, or with
 * SENTENCES its gap sentences (words when it has none, or the pack too few).
 */
export function startTypedListeningDraw(
  pack: LanguagePack,
  opts: MinigameOptions,
): RoundDraw {
  const sentences = hasListeningSentences(pack)
    ? gapPool(pack, opts.difficulty)
    : [];

  if (opts.text === "sentences" && sentences.length > 0) {
    return startGapDraw(sentences, (gap) =>
      buildTypedListeningSentenceRound(pack, gap),
    );
  }

  return choiceDraw(wordsUpToTier(pack, MAX_TIER[opts.difficulty]), (word) =>
    buildTypedListeningRound(pack, word),
  );
}

/** Listening's typed rules, the web app's: its sample round and its draw. */
export const typedListeningRules: RoundRules = {
  id: "listening",
  sampleRound: (pack) => sampleTypedListeningRound(pack),
  startDraw: startTypedListeningDraw,
};
