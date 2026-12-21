import { SETTING_KEYS } from "@fluency-arcade/core/config/game";
import {
  STUDY_EXERCISES,
  type StudyExercise,
} from "@fluency-arcade/core/features/study/studyExercises";

import { storedSetting } from "../../lib/storedSetting";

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
