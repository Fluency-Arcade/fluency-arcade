import {
  offeredLessons,
  topicCounts,
} from "@fluency-arcade/core/features/lessons/topicLessons";
import { loadPack } from "@fluency-arcade/core/packs/index";
import type { Topic } from "@fluency-arcade/core/packs/topics";
import type { WordItem } from "@fluency-arcade/core/packs/types";

import "server-only";

/**
 * The topics a pack offers, in their order, each with how many word lessons
 * it has (#1299). The same for every player, and cutting every topic takes
 * a while, so cached by pack.
 */
export async function loadTopicCounts(
  packId: string,
): Promise<{ topic: Topic; lessons: number }[]> {
  "use cache";

  return topicCounts(await loadPack(packId));
}

/** A topic's word lessons in a pack, in order; none for a topic the pack doesn't offer. The same for every player, so cached by pack and topic. */
export async function loadTopicLessons(
  packId: string,
  topic: Topic,
): Promise<WordItem[][]> {
  "use cache";

  return offeredLessons(await loadPack(packId), topic);
}
