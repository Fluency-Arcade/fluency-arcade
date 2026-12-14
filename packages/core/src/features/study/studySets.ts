/**
 * Study sets (#764): the cards a flashcard session deals, as a list of pack
 * items. DUE is the account's due cards in one prompt kind (`dueIdsOf`);
 * NEW WORDS is here; SCENE is a story mode scene's words (`sceneWordIds`).
 */
import { MAX_TIER } from "../../config/game.ts";
import type { Difficulty } from "../../game/types.ts";
import { wordsUpToTier } from "../../packs/index.ts";
import type { LanguagePack } from "../../packs/types.ts";

/**
 * NEW WORDS: the pack's askable words in the difficulty's tiers that the
 * account never answered in any prompt kind (`answered`), in pack order.
 * Gap sentences are left out.
 */
export const newWordIds = (
  pack: LanguagePack,
  answered: ReadonlySet<string>,
  difficulty: Difficulty,
): string[] =>
  wordsUpToTier(pack, MAX_TIER[difficulty])
    .filter((w) => !answered.has(w.id))
    .map((w) => w.id);

/** The study sets the study screen shows as decks, in its order. */
export const STUDY_SETS = ["due", "new", "scene"] as const;
export type StudySet = (typeof STUDY_SETS)[number];
