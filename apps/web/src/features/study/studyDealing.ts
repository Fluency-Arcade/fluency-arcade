import type { StudySet } from "@fluency-arcade/core/features/study/studySets";
import type { Difficulty, Direction } from "@fluency-arcade/core/game/types";
import { loadPack } from "@fluency-arcade/core/packs/index";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";

import { loadStudyDeal } from "@/server/reads";

import { duelsSent } from "../duel/history";
import type { StudyCard } from "./server/studyDeal";

/** A story mode scene as SCENE's deck deals it: its id, name and number of words. */
export type StudyScene = { id: string; name: string; words: number };

/** A session dealt: its study set (and SCENE's scene) and direction, the pack's words and its cards. */
export type StudyRun = {
  set: StudySet;
  scene: StudyScene | null;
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
  scene: StudyScene | null,
): Promise<StudyRun | undefined> {
  try {
    await duelsSent();

    const [cards, pack] = await Promise.all([
      loadStudyDeal({
        packId,
        set,
        direction,
        difficulty,
        ...(scene && { sceneId: scene.id }),
      }),
      loadPack(packId),
    ]);

    return cards ? { set, scene, direction, pack, cards } : undefined;
  } catch {
    return undefined;
  }
}
