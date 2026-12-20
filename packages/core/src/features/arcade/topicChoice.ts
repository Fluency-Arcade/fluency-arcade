import { playedTopic } from "../../game/minigames/shared/topicWords.ts";
import type { RaceText } from "../../game/minigames/typing-race/raceText.ts";
import type { Topic } from "../../packs/topics.ts";
import type { LanguagePack } from "../../packs/types.ts";

/**
 * What the TOPIC row shows and plays with this text, from the choice stored
 * for that text alone (#1005): a topic the pack offers for it, else ALL.
 * A grammar point is not a topic (#1099), so a stored one plays ALL.
 * `value` is the row's, so the row always shows what plays.
 */
export function topicChoice(
  pack: LanguagePack,
  text: RaceText,
  stored: string,
): { value: Topic | "all"; topic?: Topic } {
  const topic = playedTopic(pack, stored, text);

  return topic ? { value: topic, topic } : { value: "all" };
}
