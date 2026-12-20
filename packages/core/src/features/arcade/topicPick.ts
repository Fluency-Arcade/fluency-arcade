import type { Topic } from "../../packs/topics.ts";

/**
 * What a pick in the TOPIC menu writes (#1005): a topic (or ALL) to the
 * topic WORDS and SENTENCES share, a grammar point to the grammar point
 * kept apart from it. Each is written only by its own choices: ALL picked
 * while a grammar point is shown leaves that point and keeps the topic.
 * A picked topic sets the grammar point back to ALL, which the caller
 * writes under SENTENCES only.
 */
export function topicPick(
  id: string,
  topics: readonly Topic[],
  grammarShown: boolean,
): { topic?: Topic | "all"; grammar?: string } {
  const topic = topics.find((t) => t === id);

  if (topic) {
    return { topic, grammar: "all" };
  }

  if (id !== "all") {
    return { grammar: id };
  }

  return grammarShown ? { grammar: "all" } : { topic: "all" };
}
