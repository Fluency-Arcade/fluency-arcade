import { SETTING_KEYS } from "@fluency-arcade/core/config/game";
import {
  STUDY_EXERCISES,
  type StudyExercise,
} from "@fluency-arcade/core/features/study/studyExercises";
import type { StudySet } from "@fluency-arcade/core/features/study/studySets";

import { storedSetting } from "../../lib/storedSetting";

const stored = (set: StudySet) =>
  storedSetting<StudyExercise>(
    `${SETTING_KEYS.studyExercise}:${set}`,
    STUDY_EXERCISES,
    "flashcards",
  );

/**
 * Each study deck's exercise, remembered in this browser (ADR 0011) like
 * the study direction, starting as Flashcards. SCENE keeps one for every
 * scene, MISSED one for every game over.
 */
export const deckExercise: Record<StudySet, ReturnType<typeof stored>> = {
  due: stored("due"),
  new: stored("new"),
  trouble: stored("trouble"),
  learning: stored("learning"),
  justMet: stored("justMet"),
  solid: stored("solid"),
  scene: stored("scene"),
  missed: stored("missed"),
};
