/**
 * Topics in the word games (#593): which topics a pack offers, the topic a
 * stored TOPIC plays, and the words a topic's draw takes. Under ALL (no
 * topic) a draw is the difficulty's tier list, as before.
 */
import { MAX_TIER, TOPIC_MIN_WORDS } from "../../../config/game.ts";
import { askableWords } from "../../../packs/index.ts";
import { type Topic, TOPICS } from "../../../packs/topics.ts";
import type { LanguagePack, WordItem } from "../../../packs/types.ts";

/** The pack's askable words tagged with the topic. */
export const topicWords = (pack: LanguagePack, topic: Topic): WordItem[] =>
  askableWords(pack).filter((w) => w.topics?.includes(topic));

/** The topics the TOPIC row offers, in the list's order: those with at least `TOPIC_MIN_WORDS` askable words; none in a pack with no tags. */
export const offeredTopics = (pack: LanguagePack): Topic[] =>
  TOPICS.filter((topic) => topicWords(pack, topic).length >= TOPIC_MIN_WORDS);

/** The topic a stored TOPIC plays: it where the pack offers it; undefined (ALL) for ALL or any other. */
export const playedTopic = (
  pack: LanguagePack,
  stored: string,
): Topic | undefined => offeredTopics(pack).find((topic) => topic === stored);

/**
 * The words up to `maxTier`, in their order; when fewer than `need`, the
 * next tier joins whole, lowest first, until there are enough or none are
 * left.
 */
export function upToTier(
  words: readonly WordItem[],
  maxTier: number,
  need: number,
): WordItem[] {
  const within = (tier: number) => words.filter((w) => w.tier <= tier);
  const tiers = Array.from(
    { length: MAX_TIER.hard - maxTier + 1 },
    (_, i) => maxTier + i,
  );
  const tier = tiers.find((t) => within(t).length >= need) ?? MAX_TIER.hard;

  return within(tier);
}
