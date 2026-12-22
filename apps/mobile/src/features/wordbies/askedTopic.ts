import { playedTopic } from "@fluency-arcade/core/game/minigames/shared/topicWords";
import type { Topic } from "@fluency-arcade/core/packs/topics";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";

/**
 * The topic Wordbies' `topic` route param asks for (FOCUS TODAY's WEAKEST
 * TOPIC, #1056): it where the pack offers it for words, the first of a
 * repeated param; undefined for any other, which is ignored unsaved.
 */
export function askedTopic(
  pack: LanguagePack,
  param: string | string[] | undefined,
): Topic | undefined {
  const asked = Array.isArray(param) ? param[0] : param;

  return asked === undefined ? undefined : playedTopic(pack, asked, "words");
}
