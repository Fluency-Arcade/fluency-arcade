import { RACE_TEXTS } from "../../config/game.ts";
import {
  offeredTopics,
  playedTopic,
} from "../../game/minigames/shared/topicWords.ts";
import type { RaceText } from "../../game/minigames/typing-race/raceText.ts";
import { type Topic, TOPICS } from "../../packs/topics.ts";
import type { LanguagePack } from "../../packs/types.ts";
import type { ArcadeGame } from "./arcadeGames.ts";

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

/**
 * The topics a game's TOPIC row lists, in the list's order: those offered
 * for any text it plays, so the row keeps its place as the text changes.
 * Avalanche run plays sentences only (#1218), so a pack with no sentence
 * topics has no row there. Empty: no row.
 */
export const rowTopics = (pack: LanguagePack, game: ArcadeGame): Topic[] => {
  const texts: readonly RaceText[] =
    game === "typing-race" ? ["sentences"] : RACE_TEXTS;
  const offered = texts.map((text) => offeredTopics(pack, text));

  return TOPICS.filter((topic) => offered.some((list) => list.includes(topic)));
};
