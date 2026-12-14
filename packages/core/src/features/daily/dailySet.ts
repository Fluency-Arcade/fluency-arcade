/**
 * The daily challenge's set and its rounds: today's 5 items and how each is
 * asked, a pick-the-meaning round. Both apps and the server read them here,
 * so they can't deal different items.
 */
import { DAILY_ITEMS, DAILY_MIX, MAX_TIER, RULES } from "../../config/game.ts";
import {
  choiceRound,
  nearestDistractors,
} from "../../game/minigames/multiple-choice/multipleChoiceRounds.ts";
import { promptCards } from "../../game/minigames/word-strike/wordStrikeRounds.ts";
import {
  answerLang,
  langText,
  type MinigameOptions,
  type Round,
  type RoundDraw,
  targetText,
} from "../../game/types.ts";
import { isAcceptedAnswer } from "../../lib/matching.ts";
import { seededShuffle, shuffle } from "../../lib/random.ts";
import { askablePhrases } from "../../packs/index.ts";
import type { LanguagePack, PhraseItem, WordItem } from "../../packs/types.ts";

/** The daily challenge asks every item target to base, on Normal tiers. */
export const DAILY_OPTS: MinigameOptions = {
  direction: "toBase",
  difficulty: "normal",
};

/** An item the daily challenge asks: a phrase or a word. */
export type DailyItem = PhraseItem | WordItem;

/**
 * The day's items for a pack: 3 phrases, then 2 everyday words, each a
 * seeded shuffle of the pack's id and the day, so the same for every player
 * in the same order. A pack short of either fills up with Normal-tier words,
 * one per prompt card (a prompt shared by two words is asked once).
 */
export function dailyItems(pack: LanguagePack, day: string): DailyItem[] {
  const seed = `${pack.meta.id}:${day}`;
  const maxTier = MAX_TIER[DAILY_OPTS.difficulty];
  const phrases = seededShuffle(
    askablePhrases(pack).filter((p) => p.tier <= maxTier),
    `${seed}:phrases`,
  ).slice(0, DAILY_MIX.phrases);
  const cards = seededShuffle(promptCards(pack, DAILY_OPTS), seed);
  const everyday = cards
    .flatMap((card) => card.filter((w) => w.everyday).slice(0, 1))
    .slice(0, DAILY_MIX.everyday);
  const others = cards
    .filter((card) => !card.some((w) => everyday.includes(w)))
    .map((card) => card[0]);

  return [...phrases, ...everyday, ...others].slice(0, DAILY_ITEMS);
}

/** A phrase asked target to base, its meaning picked from four. */
function phraseRound(
  pack: LanguagePack,
  phrase: PhraseItem,
  random: (() => number) | null,
): Round {
  const { target, base } = pack.meta;
  // Its wrong options are other phrases' meanings, as Multiple choice picks a word's.
  const meaning = (p: PhraseItem) => p.base[0];
  const wrong = nearestDistractors(
    pack,
    phrase,
    askablePhrases(pack),
    RULES.choiceOptions - 1,
    random,
    meaning,
    (text) => isAcceptedAnswer(text, phrase.base, pack.matching, base.code),
  );
  const options = [phrase, ...wrong].map(meaning);

  return {
    itemId: phrase.id,
    promptId: phrase.id,
    promptKind: "toBase",
    tier: phrase.tier,
    prompt: targetText(target, phrase),
    accepted: phrase.base,
    reveal: langText(base, phrase.base[0]),
    answerLang: answerLang(base),
    options: random ? shuffle(options, random) : options,
  };
}

/**
 * One daily item as its round: the target shown, its main meaning picked
 * from four, the wrong ones other items' of the same kind (phrases for a
 * phrase, words for a word). Options in order by `random`, or the answer
 * first when null.
 */
export function dailyRound(
  pack: LanguagePack,
  item: DailyItem,
  random: (() => number) | null,
): Round {
  const round =
    item.kind === "phrase"
      ? phraseRound(pack, item, random)
      : choiceRound(pack, item, "toBase", random, () => true);

  return { ...round, itemKind: item.kind };
}

/** Deals the day's items in order, once each. */
export function dailyDraw(pack: LanguagePack, day: string): RoundDraw {
  const items = dailyItems(pack, day);
  let i = 0;

  return {
    next: () => dailyRound(pack, items[i++ % items.length], Math.random),
    workIn: () => {
      // The set is the same for everyone, so missed items are not woven in.
    },
  };
}
