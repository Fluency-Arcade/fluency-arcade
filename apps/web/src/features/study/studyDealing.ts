import type { StudyCard } from "@fluency-arcade/core/features/study/flashcards";
import type {
  DeckWords,
  StudyExercise,
} from "@fluency-arcade/core/features/study/studyExercises";
import type { StudySet } from "@fluency-arcade/core/features/study/studySets";
import type { Difficulty, Direction } from "@fluency-arcade/core/game/types";
import { loadPack } from "@fluency-arcade/core/packs/index";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";

import { loadStudyDeal } from "@/server/reads";

import { duelsSent } from "../duel/history";

/**
 * The deck a link opens study mode on, in the shelf's third place: a story
 * mode scene's (its STUDY step, `?scene=`) or a game over's missed items
 * (STUDY MISSED, `?missed=`, #925). `name` is the set's name, `words` how
 * many it deals as each exercise, and `href` the address that opens it,
 * where a drill's BACK returns.
 */
export type LinkedSet = {
  name: string;
  words: DeckWords;
  href: `/study?${string}`;
} & (
  { set: "scene"; id: string } | { set: "missed"; itemIds: readonly string[] }
);

/** A session dealt: its study set (and the linked deck it is, if any) and direction, the pack's words and its cards. */
export type StudyRun = {
  set: StudySet;
  linked: LinkedSet | null;
  direction: Direction;
  pack: LanguagePack;
  cards: StudyCard[];
};

/**
 * A session's cards from the server and the pack's words, once any session
 * still being sent is in, so a card just rated isn't dealt again. Undefined
 * when either failed (offline, signed out elsewhere). The `try` is here, not
 * in the screen: the React Compiler skips a component with one.
 */
export async function dealOrOffline(
  packId: string,
  set: StudySet,
  direction: Direction,
  difficulty: Difficulty,
  /** The linked deck, when `set` is its set. */
  linked: LinkedSet | null,
  exercise: StudyExercise,
): Promise<StudyRun | undefined> {
  try {
    await duelsSent();

    const [cards, pack] = await Promise.all([
      loadStudyDeal({
        packId,
        set,
        direction,
        difficulty,
        exercise,
        ...(linked?.set === "scene" && { sceneId: linked.id }),
        ...(linked?.set === "missed" && { missedIds: linked.itemIds }),
      }),
      loadPack(packId),
    ]);

    return cards ? { set, linked, direction, pack, cards } : undefined;
  } catch {
    return undefined;
  }
}
