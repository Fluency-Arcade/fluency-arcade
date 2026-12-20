import { playedGrammar } from "../../game/minigames/shared/grammarGaps.ts";
import { playedTopic } from "../../game/minigames/shared/topicWords.ts";
import type { RaceText } from "../../game/minigames/typing-race/raceText.ts";
import type { Topic } from "../../packs/topics.ts";
import type { LanguagePack } from "../../packs/types.ts";

/**
 * What the TOPIC row shows and plays with this text, from the choice stored
 * for that text alone (#1005): a topic the pack offers for it, or under
 * SENTENCES a grammar point it offers; else ALL. `value` is the row's,
 * so the row always shows what plays.
 */
export function topicChoice(
  pack: LanguagePack,
  text: RaceText,
  stored: string,
): { value: string; topic?: Topic; grammar?: string } {
  const topic = playedTopic(pack, stored, text);
  const grammar =
    text === "sentences" && !topic ? playedGrammar(pack, stored) : undefined;

  if (topic) {
    return { value: topic, topic };
  }

  return grammar ? { value: grammar, grammar } : { value: "all" };
}
