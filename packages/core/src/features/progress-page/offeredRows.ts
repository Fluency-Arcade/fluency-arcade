import { offeredGrammar } from "../../game/minigames/shared/grammarGaps.ts";
import { offeredTopics } from "../../game/minigames/shared/topicWords.ts";
import {
  GRAMMAR_GROUPS,
  type GrammarGroup,
} from "../../packs/grammarGroups.ts";
import type { Topic } from "../../packs/topics.ts";
import type { GrammarItem, LanguagePack } from "../../packs/types.ts";
import type { Offered } from "./breakdown.ts";

/** The rows a pack offers beyond the fixed ones: TOPIC's topics, GRAMMAR's grammar points (`offeredGrammar`) and SKILL's grammar groups, those with an offered point, each in its order. */
export interface OfferedRows {
  topics: readonly Topic[];
  grammar: readonly GrammarItem[];
  groups: readonly GrammarGroup[];
}

/** A pack's TOPIC rows (its offered topics with words), GRAMMAR rows (its offered grammar points) and SKILL's grammar rows, as the Progress page and its skeleton read them, on the web and in the mobile app. */
export function offeredRows(pack: LanguagePack): OfferedRows {
  const grammar = offeredGrammar(pack);

  return {
    topics: offeredTopics(pack, "words"),
    grammar,
    groups: GRAMMAR_GROUPS.filter((group) =>
      grammar.some((g) => g.group === group),
    ),
  };
}

/** The offered rows as the core's breakdown names them: grammar points by id. */
export const offeredIds = ({
  topics,
  grammar,
  groups,
}: OfferedRows): Offered => ({
  topics,
  grammar: grammar.map((g) => g.id),
  groups,
});
