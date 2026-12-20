import { SETTING_KEYS } from "@fluency-arcade/core/config/game";
import {
  STUDY_EXERCISES,
  type StudyDeck,
  type StudyExercise,
} from "@fluency-arcade/core/features/study/studyExercises";
import type { StudyDirection } from "@fluency-arcade/core/features/study/studyOptions";
import {
  SHELF_SETS,
  type StudySet,
} from "@fluency-arcade/core/features/study/studySets";
import type { StudyShelf } from "@fluency-arcade/core/features/study/studyShelf";
import type { Difficulty } from "@fluency-arcade/core/game/types";

import { storedSetting } from "../../lib/storedSetting";
import type { LinkedSet } from "./studyDealing";

/** The study screen's TYPE (#1090), remembered in this browser (ADR 0011) for every deck, starting as Flashcards. */
export const studyType = storedSetting<StudyExercise>(
  SETTING_KEYS.studyType,
  STUDY_EXERCISES,
  "flashcards",
);

/** Whether DIRECTION is on BOTH (#1090), remembered like TYPE; off, it is `studyDirection`, the last single direction. */
export const studyBoth = storedSetting<"one" | "both">(
  SETTING_KEYS.studyBoth,
  ["one", "both"],
  "one",
);

/** DECK's values, in order: a story mode scene's when the screen was opened from one, then LAST GAME and the shelf's own. */
export const boardSets = (linked: LinkedSet | null): StudySet[] => [
  ...(linked?.set === "scene" ? (["scene"] as const) : []),
  "missed",
  ...SHELF_SETS,
];

/** LAST GAME before the account's first game: nothing to deal. */
const NO_GAME: StudyDeck = { words: 0, sentences: {}, first: {} };

/**
 * A deck as the options board deals it: DUE in the direction (BOTH's
 * own), NEW WORDS at the difficulty, LAST GAME a game over's address's
 * (`linked`, which wins) or the shelf's, and a scene's from its link. Null
 * when the shelf didn't load (counts unknown: START still deals).
 */
export function boardDeck(
  set: StudySet,
  shelf: StudyShelf | null,
  linked: LinkedSet | null,
  direction: StudyDirection,
  difficulty: Difficulty,
): StudyDeck | null {
  if (linked?.set === set) {
    return linked.deck;
  }

  if (!shelf) {
    return null;
  }

  switch (set) {
    case "due":
      return shelf.dueDecks[direction];
    case "new":
      return shelf.newDecks[difficulty];
    case "missed":
      return shelf.lastGame ?? NO_GAME;
    case "scene":
      return null;
    default:
      return shelf[set];
  }
}
