import { DIRECTIONS } from "@fluency-arcade/core/config/game";
import {
  drillPractice,
  type StudyExercise,
} from "@fluency-arcade/core/features/study/studyExercises";
import type { Direction } from "@fluency-arcade/core/game/types";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";

/**
 * Where START goes for a drill (#883, #1094): its practice round on the
 * play route, on the deck's dealt words (`practice`, space-separated; a
 * sentence drill's are those with a sentence) and, for Word Strike, in the
 * study direction, as the Wordbook's practice rounds go. Null for
 * Flashcards, and for a drill with too few words it can ask: START then
 * plays Flashcards.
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
