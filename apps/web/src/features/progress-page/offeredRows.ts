import { offeredGrammar } from "@fluency-arcade/core/game/minigames/shared/grammarGaps";
import { offeredTopics } from "@fluency-arcade/core/game/minigames/shared/topicWords";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";

import type { OfferedRows } from "./BreakdownTable";

/** A pack's TOPIC rows (its offered topics with words) and GRAMMAR rows (its offered grammar points), as the page and its skeleton both read them. */
export const offeredRows = (pack: LanguagePack): OfferedRows => ({
  topics: offeredTopics(pack, "words"),
  grammar: offeredGrammar(pack),
});
