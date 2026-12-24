/**
 * Topics (#593, #1004): which topics a pack offers for each text, as study
 * mode's TOPIC, the Wordbook and the level check's topic bands show them,
 * and the words or gap sentences each one has.
 */
import { MAX_TIER, TOPIC_MIN_WORDS } from "../../../config/game.ts";
import { askableGaps, askableWords } from "../../../packs/index.ts";
import { type Topic, TOPICS } from "../../../packs/topics.ts";
import type {
  GapPrompt,
  LanguagePack,
  WordItem,
} from "../../../packs/types.ts";
import type { RaceText } from "../typing-race/raceText.ts";

/** The pack's askable words tagged with the topic. */
export const topicWords = (pack: LanguagePack, topic: Topic): WordItem[] =>
  askableWords(pack).filter((w) => w.topics?.includes(topic));

/** The ids among `itemIds` of the topic's askable words, in their order: study mode's TOPIC (#1245) narrows a deck to them. */
export function inTopic(
  pack: LanguagePack,
  topic: Topic,
  itemIds: readonly string[],
): string[] {
  const inIt = new Set(topicWords(pack, topic).map((w) => w.id));

  return itemIds.filter((id) => inIt.has(id));
}

/** The pack's askable gap sentences tagged with the topic (by what the whole sentence is about, not its tested item). */
export const topicGaps = (pack: LanguagePack, topic: Topic): GapPrompt[] =>
  askableGaps(pack).filter((g) => g.topics?.includes(topic));

/**
 * The topics a pack offers with this text, in the list's order:
 * those with at least `TOPIC_MIN_WORDS` askable words, or with SENTENCES
 * gap sentences; none in a pack with no tags for it.
 */
export const offeredTopics = (pack: LanguagePack, text: RaceText): Topic[] =>
  TOPICS.filter(
    (topic) =>
      (text === "words" ? topicWords : topicGaps)(pack, topic).length >=
      TOPIC_MIN_WORDS,
  );

/**
 * The items up to `maxTier` (each one's tier as `tierOf` reads it), in
 * their order; when fewer than `need`, the next tier joins
 * whole, lowest first, until there are enough or none are left.
 */
export function upToTier<T>(
  items: readonly T[],
  maxTier: number,
  need: number,
  tierOf: (item: T) => number,
): T[] {
  const within = (tier: number) => items.filter((i) => tierOf(i) <= tier);
  const tiers = Array.from(
    { length: MAX_TIER.hard - maxTier + 1 },
    (_, i) => maxTier + i,
  );
  const tier = tiers.find((t) => within(t).length >= need) ?? MAX_TIER.hard;

  return within(tier);
}
