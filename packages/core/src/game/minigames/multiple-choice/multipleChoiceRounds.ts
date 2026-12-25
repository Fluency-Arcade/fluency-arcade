/**
 * Multiple choice's rounds: plain functions with no React, so they can be
 * tested with `node --test`. Relative imports keep it loadable there.
 */
import { MAX_TIER, RULES } from "../../../config/game.ts";
import { editDistance } from "../../../lib/editDistance.ts";
import {
  isAcceptedAnswer,
  normalizeAnswer,
  withoutClarifier,
} from "../../../lib/matching.ts";
import { drawOrder, dueRankOf, shuffle } from "../../../lib/random.ts";
import { askableWords, wordsUpToTier } from "../../../packs/index.ts";
import type { LanguagePack, WordItem } from "../../../packs/types.ts";
import {
  answerLang,
  type Direction,
  langText,
  type MinigameOptions,
  type Round,
  type RoundDraw,
  type RoundRules,
  targetText,
} from "../../types.ts";
import { type ChoiceItem, sameAnswer } from "../shared/sameAnswer.ts";
import {
  acceptedBases,
  acceptedTargets,
  practiceWords,
} from "../word-strike/wordStrikeRounds.ts";

/**
 * The wrong options for a word: other words of the pack whose shown text is
 * not accepted as the round's answer (`isRight`, so homographs, folded
 * accents and dropped articles count) and that share neither an answer nor a
 * meaning with the word or each other, closest first (`nearestDistractors`).
 * Fewer than asked only in a pack too small to have enough.
 */
export function distractors(
  pack: LanguagePack,
  word: WordItem,
  count: number,
  random: (() => number) | null,
  shown: (w: WordItem) => string,
  isRight: (text: string) => boolean,
): WordItem[] {
  return nearestDistractors(
    pack,
    word,
    askableWords(pack),
    count,
    random,
    shown,
    isRight,
  );
}

const lookKeys = new WeakMap<LanguagePack, Map<string, string[]>>();

/**
 * How an item's target form looks to a player, to rank wrong options by how
 * close they are: its reading where it has one (kana, pinyin), its clarifier
 * left out, folded as the pack's matching folds it, then decomposed, so a
 * Hangul syllable is its letters and an accent its own mark: 싸다 and 살다 are
 * one letter from 사다, 쓰다 two. Built once per pack and item: folding the
 * whole pack for each round made dealing slow.
 */
function lookKey(pack: LanguagePack, item: ChoiceItem): string[] {
  let keys = lookKeys.get(pack);

  if (!keys) {
    keys = new Map();
    lookKeys.set(pack, keys);
  }

  let key = keys.get(item.id);

  if (key === undefined) {
    const form = (item.kind === "word" && item.reading) || item.target;

    key = Array.from(
      normalizeAnswer(
        withoutClarifier(form),
        pack.matching,
        pack.meta.target.code,
      ).normalize("NFD"),
    );
    keys.set(item.id, key);
  }

  return key;
}

/**
 * Whether a candidate is another kind of word than the item: a verb's wrong
 * options are verbs and any other word's are not, so a verb among nouns
 * doesn't give the answer away (#1215). Only a tagged word has a kind; an
 * untagged item (a phrase, a word of a pack not tagged yet) takes any, and an
 * untagged candidate only after the tagged ones that fit.
 */
function otherKind(item: ChoiceItem, candidate: ChoiceItem): boolean {
  const typeOf = (x: ChoiceItem) =>
    x.kind === "word" ? x.wordType : undefined;
  const type = typeOf(item);
  const candidateType = typeOf(candidate);

  return (
    type !== undefined &&
    (candidateType === undefined ||
      (candidateType === "verb") !== (type === "verb"))
  );
}

/**
 * `distractors` from any pool of the item's kind: a phrase's are other
 * phrases (the daily challenge). Close wrong options: verbs for a verb and
 * other words for the rest (`otherKind`), filled with the others when too
 * few fit; among them the items whose target forms look or sound most like
 * the item's (fewest letters apart, by `lookKey`), ties by the nearest tier,
 * then at random by `random` (pack order when null).
 */
export function nearestDistractors<T extends ChoiceItem>(
  pack: LanguagePack,
  item: T,
  items: readonly T[],
  count: number,
  random: (() => number) | null,
  shown: (x: T) => string,
  isRight: (text: string) => boolean,
): T[] {
  const key = lookKey(pack, item);
  const pool = items
    .filter((x) => x.id !== item.id)
    .map((x) => ({
      x,
      other: Number(otherKind(item, x)),
      apart: editDistance(lookKey(pack, x), key),
      tiers: Math.abs(x.tier - item.tier),
    }));
  const near = (random ? shuffle(pool, random) : pool)
    .sort((a, b) => a.other - b.other || a.apart - b.apart || a.tiers - b.tiers)
    .map(({ x }) => x);
  const picked: T[] = [];

  // Matching is slow, so only the candidates reached are checked, not the
  // whole pack: checking every word made each round scan the pack.
  for (const candidate of near) {
    if (picked.length === count) {
      break;
    }

    if (
      !isRight(shown(candidate)) &&
      ![item, ...picked].some((other) => sameAnswer(pack, candidate, other))
    ) {
      picked.push(candidate);
    }
  }

  return picked;
}

/**
 * A word as a round asked in one direction, with the right option and the
 * wrong ones; shuffled for a duel, in a fixed order for the preview.
 */
export const buildChoiceRound = (
  pack: LanguagePack,
  word: WordItem,
  direction: Direction,
  random: boolean,
  /** A sample on a card: only wrong options whose text fits its chips. */
  fits: (text: string) => boolean = () => true,
): Round =>
  choiceRound(pack, word, direction, random ? Math.random : null, fits);

/** A word as a round asked in one direction, its wrong options and order by `random` (pack order, right first, when null). */
export function choiceRound(
  pack: LanguagePack,
  word: WordItem,
  direction: Direction,
  random: (() => number) | null,
  fits: (text: string) => boolean,
  /** The right answers, where the minigame takes more than the way round does. */
  rightAnswers?: string[],
): Round {
  const { target, base } = pack.meta;
  const toTarget = direction === "toTarget";
  const shown = (w: WordItem) => (toTarget ? w.target : w.base[0]);
  const answer = toTarget ? target : base;
  const accepted =
    rightAnswers ??
    (toTarget
      ? acceptedTargets(pack, word.base[0])
      : acceptedBases(pack, word));
  const isRight = (text: string) =>
    isAcceptedAnswer(text, accepted, pack.matching, answer.code);
  const wrong = distractors(
    pack,
    word,
    RULES.choiceOptions - 1,
    random,
    shown,
    (text) => isRight(text) || !fits(text),
  );
  const options = [word, ...wrong].map(shown);
  const readings = toTarget
    ? Object.fromEntries(
        [word, ...wrong].flatMap((w) =>
          w.reading ? [[w.target, w.reading]] : [],
        ),
      )
    : {};

  return {
    itemId: word.id,
    promptId: word.id,
    promptKind: direction,
    tier: word.tier,
    prompt: toTarget ? langText(base, word.base[0]) : targetText(target, word),
    accepted,
    reveal: toTarget ? targetText(target, word) : langText(base, word.base[0]),
    answerLang: answerLang(answer),
    options: random ? shuffle(options, random) : options,
    ...(Object.keys(readings).length > 0 && { readings }),
  };
}

/**
 * Another game's word round with four options to pick from (PICK, #839):
 * its word shown as `side` shows it and three other pack words dealt as
 * Multiple choice deals them, none of them an answer the round takes.
 */
/**
 * Whether a pack's word picks answered this way can carry a reading under
 * them (`choiceRound`'s `readings`): target-language answers in a pack whose
 * words have readings. A blank row of picks takes their height (#1253).
 */
export const choicesRead = (pack: LanguagePack, direction: Direction) =>
  direction === "toTarget" && askableWords(pack).some((w) => w.reading);

export function withWordChoices(
  pack: LanguagePack,
  word: WordItem,
  round: Round,
  side: Direction,
  random: () => number = Math.random,
): Round {
  const { options, readings } = choiceRound(
    pack,
    word,
    side,
    random,
    () => true,
    round.accepted,
  );

  return { ...round, options, ...(readings && { readings }) };
}

/** Which way round a round asks, picked at random per round (by `random`, `Math.random` unless seeded). */
function randomDirection(random: () => number = Math.random): Direction {
  return random() < 0.5 ? "toTarget" : "toBase";
}

/**
 * A draw order over these words, each dealt as `build` makes its round; an
 * account's missed items are worked in early.
 */
export function choiceDraw(
  words: readonly WordItem[],
  build: (word: WordItem) => Round,
): RoundDraw {
  const draw = drawOrder(words);

  return {
    next: () => build(draw.next()),
    workIn: (dueItemIds) => {
      draw.workIn(dueRankOf(dueItemIds, (word) => [word.id]));
    },
  };
}

/** The words in the difficulty's tiers, in a shuffled draw order, each asked a random way round. */
export function startChoiceDraw(
  pack: LanguagePack,
  opts: MinigameOptions,
): RoundDraw {
  return choiceDraw(wordsUpToTier(pack, MAX_TIER[opts.difficulty]), (word) =>
    buildChoiceRound(pack, word, randomDirection(), true),
  );
}

/** A practice duel deals the missed words themselves, each its own round. */
export function startChoicePracticeDraw(
  pack: LanguagePack,
  itemIds: readonly string[],
): RoundDraw {
  const draw = drawOrder(practiceWords(pack, itemIds));

  return {
    next: () => buildChoiceRound(pack, draw.next(), randomDirection(), true),
    workIn: () => {},
  };
}

/** Multiple choice's rules, the same in every app: its sample round and its draw. */
export const multipleChoiceRules: RoundRules = {
  id: "multiple-choice",
  // The pack's first word, asked to the target language, its options in the pack's order.
  sampleRound: (pack) =>
    buildChoiceRound(pack, askableWords(pack)[0], "toTarget", false),
  startDraw: startChoiceDraw,
  startPracticeDraw: (pack, _opts, itemIds) =>
    startChoicePracticeDraw(pack, itemIds),
};
