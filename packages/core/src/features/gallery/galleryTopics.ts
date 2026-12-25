/**
 * The gallery's topics (#1292): for each topic the pack offers, how many
 * askable words it has, how many of them the account has met and how many
 * are painted. Read from the same topic words as the Progress page's TOPIC
 * rows (`breakdownTopics`), so a topic's painted count is that row's SOLID.
 */
import type { Topic } from "../../packs/topics.ts";
import type { LanguagePack } from "../../packs/types.ts";
import { breakdownTopics } from "../progress-page/breakdown.ts";
import type { LabelledItem } from "../wordbook/wordbookLabels.ts";
import type { TopicWords } from "./paintedCells.ts";

/** One frame's topic with its words. */
export interface GalleryTopic extends TopicWords {
  topic: Topic;
}

/**
 * The offered topics, in the topics' order. A word is met once it has a
 * Wordbook label (answered outside Typing race) and painted while that
 * label is SOLID; a word in two topics counts in both. `items` are the
 * account's labelled items, none for a guest.
 */
export function galleryTopics(
  pack: LanguagePack,
  items: readonly Pick<LabelledItem, "itemId" | "label">[],
): GalleryTopic[] {
  const labels = new Map(items.map((i) => [i.itemId, i.label.label]));

  return [...breakdownTopics(pack)].map(([topic, words]) => {
    const met = [...words].flatMap((id) => labels.get(id) ?? []);

    return {
      topic,
      words: words.size,
      met: met.length,
      painted: met.filter((label) => label === "solid").length,
    };
  });
}
