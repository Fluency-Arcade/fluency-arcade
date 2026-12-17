/**
 * Study sets (#764): the cards a flashcard session deals, as a list of pack
 * items. DUE is the account's due cards in one prompt kind (`dueIdsOf`);
 * NEW WORDS and MISSED are here; SCENE is a story mode scene's words
 * (`sceneWordIds`).
 */
import { MAX_TIER } from "../../config/game.ts";
import type { Difficulty } from "../../game/types.ts";
import { findItem, wordsUpToTier } from "../../packs/index.ts";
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

/**
 * MISSED (#925): the items a run missed, as its game over hands them to
 * study mode, kept to what a flashcard shows (the pack's words and
 * phrases), each once, in the order first missed. A gap sentence's round
 * counts under the item it tests, so a missed sentence comes in as its
 * word; a grammar point or a Ticket office number has no card.
 */
export const missedStudyIds = (
  pack: LanguagePack,
  itemIds: readonly string[],
): string[] =>
  [...new Set(itemIds)].filter((id) => {
    const kind = findItem(pack, id)?.kind;

    return kind === "word" || kind === "phrase";
  });

/** The study sets the study screen shows as decks, in its order. */
export const STUDY_SETS = ["due", "new", "scene", "missed"] as const;
export type StudySet = (typeof STUDY_SETS)[number];
