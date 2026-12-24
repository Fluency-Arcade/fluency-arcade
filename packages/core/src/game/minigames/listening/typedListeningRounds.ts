/**
 * Listening's typed rounds (#804): the word or sentence is spoken and the
 * player types what they heard, in the language. Plain functions with no
 * React, so they can be tested with `node --test`. Relative imports keep it
 * loadable there. The phone app deals them (#1107); the web's Dance-off
 * plays by its difficulty instead (#1250).
 */
import { drawWords } from "../../../features/arcade/arcadeWords.ts";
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
import { choiceDraw } from "../multiple-choice/multipleChoiceRounds.ts";
import { fullSentence } from "../sentence-building/sentenceBuildingRounds.ts";
import { sentencePool } from "../shared/grammarGaps.ts";
import {
  hasListeningSentences,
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

/** The card's and how-to's sample word: the pack's first short enough to fit the sample box, or its first. */
export function sampleWord(pack: LanguagePack): WordItem {
  const words = askableWords(pack);

  return words.find((w) => w.target.length <= PREVIEW_MAX_CHARS) ?? words[0];
}

/** The card's and how-to's sample round: the sample word typed back. */
export const sampleTypedListeningRound = (pack: LanguagePack): Round =>
  buildTypedListeningRound(pack, sampleWord(pack));

/**
 * A shuffled draw order of the words `drawWords` gives (the difficulty's
 * tiers, or an arcade run's, #1247), or with SENTENCES the gap sentences
 * `sentencePool` gives (words when the pack has too few), each typed back
 * in the language at its answer's time (#858). The phone app's Dance-off;
 * the web's plays by difficulty (`danceOffRounds.ts`, #1250).
 */
export function startTypedListeningDraw(
  pack: LanguagePack,
  opts: MinigameOptions,
): RoundDraw {
  const sentences =
    opts.text === "sentences" && hasListeningSentences(pack)
      ? sentencePool(pack, opts)
      : [];

  if (sentences.length > 0) {
    return startGapDraw(sentences, (gap) =>
      withFuse(
        buildTypedListeningSentenceRound(pack, gap),
        "sentences-type",
        opts.difficulty,
      ),
    );
  }

  return choiceDraw(drawWords(pack, opts), (word) =>
    withFuse(
      buildTypedListeningRound(pack, word),
      "words-type",
      opts.difficulty,
    ),
  );
}

/** Listening's rules as the phone app plays them: its sample round and its draw. */
export const typedListeningRules: RoundRules = {
  id: "listening",
  // The ready screen's round, at the time the first round will have, so the beat shown matches (#858).
  sampleRound: (pack, opts) =>
    withFuse(
      sampleTypedListeningRound(pack),
      opts.text === "sentences" &&
        hasListeningSentences(pack) &&
        sentencePool(pack, opts).length > 0
        ? "sentences-type"
        : "words-type",
      opts.difficulty,
    ),
  startDraw: startTypedListeningDraw,
};
