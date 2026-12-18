import { DIRECTIONS } from "@fluency-arcade/core/config/game";
import {
  drillPractice,
  isSentenceDrill,
  type SENTENCE_DRILLS,
  STUDY_EXERCISES,
  type StudyExercise,
} from "@fluency-arcade/core/features/study/studyExercises";
import type { StudySet } from "@fluency-arcade/core/features/study/studySets";
import type { Direction } from "@fluency-arcade/core/game/types";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";

/** The study exercises the app offers: all but the sentence drills, which wait for #882. */
export type AppExercise = Exclude<
  StudyExercise,
  (typeof SENTENCE_DRILLS)[number]
>;

/** The app's exercise list, in the web's order. */
export const APP_EXERCISES = STUDY_EXERCISES.filter(
  (e): e is AppExercise => !isSentenceDrill(e),
);

/** The decks on the app's shelf: MISSED is the web's only (#925). */
export const APP_STUDY_SETS = [
  "due",
  "new",
  "scene",
] as const satisfies readonly StudySet[];

export type AppStudySet = (typeof APP_STUDY_SETS)[number];

/**
 * Where STUDY goes for a drill (#883): its practice round on the play
 * route, on the deck's dealt words (`practice`, space-separated) and, for
 * Word Strike, in the study direction, as the Wordbook's practice rounds
 * go. Null for Flashcards, and for a drill with too few words it can ask:
 * STUDY then plays Flashcards.
 */
export function drillRoute(
  exercise: StudyExercise,
  pack: LanguagePack,
  itemIds: readonly string[],
  direction: Direction,
) {
  const drill = drillPractice(exercise, pack, itemIds, direction);

  if (!drill) {
    return null;
  }

  // Word Strike's practice comes back as the direction it asks in.
  const way = DIRECTIONS.find((d) => d === drill.kind);

  return {
    pathname: "/play/[minigame]",
    params: {
      minigame: way ? "word-strike" : drill.kind,
      practice: drill.itemIds.join(" "),
      ...(way && { direction: way }),
    },
  } as const;
}
