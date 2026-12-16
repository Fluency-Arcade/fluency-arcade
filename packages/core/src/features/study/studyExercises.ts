/**
 * Study exercises (#786): the ways a study deck can be studied. Flashcards
 * is study mode's own session; the others are drills, played as that
 * minigame's practice duel on the words the deck deals.
 */
import { PRACTICE_MIN_MISSED } from "../../config/game.ts";
import {
  type MinigameId,
  promptKindFor,
} from "../../game/minigames/shared/ids.ts";
import { practiceWords } from "../../game/minigames/word-strike/wordStrikeRounds.ts";
import type { Direction, PromptKind } from "../../game/types.ts";
import type { LanguagePack } from "../../packs/types.ts";

/** Every study exercise, in the exercise list's order. */
export const STUDY_EXERCISES = [
  "flashcards",
  "word-strike",
  "multiple-choice",
  "matching-pairs",
] as const satisfies readonly ("flashcards" | MinigameId)[];
export type StudyExercise = (typeof STUDY_EXERCISES)[number];

/**
 * The practice duel a drill plays on a deck's dealt words: its way (Word
 * Strike's prompt kind in the study direction, or the minigame) and the
 * words it can ask, in the order dealt. Null for Flashcards, and for a
 * drill that can ask fewer than `PRACTICE_MIN_MISSED` of them: STUDY then
 * deals Flashcards.
 */
export function drillPractice(
  exercise: StudyExercise,
  pack: LanguagePack,
  itemIds: readonly string[],
  direction: Direction,
): { kind: PromptKind | MinigameId; itemIds: string[] } | null {
  if (exercise === "flashcards") {
    return null;
  }

  const askable = new Set(practiceWords(pack, itemIds).map((w) => w.id));

  if (askable.size < PRACTICE_MIN_MISSED) {
    return null;
  }

  return {
    kind:
      exercise === "word-strike"
        ? promptKindFor(exercise, direction)
        : exercise,
    itemIds: itemIds.filter((id) => askable.has(id)),
  };
}

/**
 * Whether a deck dealing `words` words can be studied as this exercise: a
 * drill needs `PRACTICE_MIN_MISSED` (null: the shelf didn't load, so the
 * deal decides).
 */
export const exerciseOpen = (
  exercise: StudyExercise,
  words: number | null,
): boolean =>
  exercise === "flashcards" || words === null || words >= PRACTICE_MIN_MISSED;

/** The exercise STUDY plays: the deck's chosen one, or Flashcards while it is closed. */
export const playedExercise = (
  chosen: StudyExercise,
  words: number | null,
): StudyExercise => (exerciseOpen(chosen, words) ? chosen : "flashcards");
