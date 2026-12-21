import { knownRecordOf } from "@fluency-arcade/core/features/level-check/topicCheck";
import { offeredTopics } from "@fluency-arcade/core/game/minigames/shared/topicWords";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";

/** Whether the result's START PLAYING opens TOPICS YOU KNOW? (#1039): on a pack that offers a topic, as the web's does. */
export const opensTopics = (pack: LanguagePack): boolean =>
  offeredTopics(pack, "words").length > 0;

/**
 * What TOPICS YOU KNOW?'s end sends through `saveGame`: the `saved` words as
 * `knownRecordOf`'s flashcards game, with no coach read and no best; null
 * when none was saved, so nothing is sent.
 */
export const knownWordsSave = (
  id: string,
  packId: string,
  saved: readonly string[],
) =>
  saved.length > 0
    ? {
        startedAt: 0,
        score: saved.length,
        readFirst: [],
        offerBest: false,
        record: knownRecordOf(id, packId, saved),
      }
    : null;
