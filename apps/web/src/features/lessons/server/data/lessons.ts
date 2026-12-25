import { topicLessons } from "@fluency-arcade/core/features/lessons/topicLessons";
import { offeredTopics } from "@fluency-arcade/core/game/minigames/shared/topicWords";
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

  const pack = await loadPack(packId);

  return offeredTopics(pack, "words").map((topic) => ({
    topic,
    lessons: topicLessons(pack, topic).length,
  }));
}

/** A topic's word lessons in a pack, in order; none for a topic the pack doesn't offer. The same for every player, so cached by pack and topic. */
export async function loadTopicLessons(
  packId: string,
  topic: Topic,
): Promise<WordItem[][]> {
  "use cache";

  const pack = await loadPack(packId);

  return offeredTopics(pack, "words").includes(topic)
    ? topicLessons(pack, topic)
    : [];
}
