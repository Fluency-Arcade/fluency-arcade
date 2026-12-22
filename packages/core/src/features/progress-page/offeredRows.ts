import { offeredGrammar } from "../../game/minigames/shared/grammarGaps.ts";
import { offeredTopics } from "../../game/minigames/shared/topicWords.ts";
import type { Topic } from "../../packs/topics.ts";
import type { GrammarItem, LanguagePack } from "../../packs/types.ts";
import type { Offered } from "./breakdown.ts";

/** The rows a pack offers beyond the fixed ones: TOPIC's topics and GRAMMAR's grammar points (`offeredGrammar`), each in its order. */
export interface OfferedRows {
  topics: readonly Topic[];
  grammar: readonly GrammarItem[];
}

/** A pack's TOPIC rows (its offered topics with words) and GRAMMAR rows (its offered grammar points), as the Progress page and its skeleton read them, on the web and in the mobile app. */
export const offeredRows = (pack: LanguagePack): OfferedRows => ({
  topics: offeredTopics(pack, "words"),
  grammar: offeredGrammar(pack),
});

/** The offered rows as the core's breakdown names them: grammar points by id. */
export const offeredIds = ({ topics, grammar }: OfferedRows): Offered => ({
  topics,
  grammar: grammar.map((g) => g.id),
});
