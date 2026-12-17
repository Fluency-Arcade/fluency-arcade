import {
  DIFFICULTIES,
  DIRECTIONS,
  STUDY,
} from "@fluency-arcade/core/config/game";
import { sceneWordIds } from "@fluency-arcade/core/features/story/scenes";
import {
  missedStudyIds,
  newWordIds,
  STUDY_SETS,
} from "@fluency-arcade/core/features/study/studySets";
import type { CardAnswer } from "@fluency-arcade/core/game/fsrs/cardOf";
import {
  cardAnswerOf,
  dueCards,
  dueIdsOf,
} from "@fluency-arcade/core/game/fsrs/dueCards";
import { shuffle } from "@fluency-arcade/core/lib/random";
import {
  isPackId,
  loadPack,
  loadScenes,
} from "@fluency-arcade/core/packs/index";
import { z } from "zod";

import { readWordNotes } from "../../../server/data/notes";
import { readAnsweredIds } from "./data/answered";
import { readAnswerRows } from "./data/due";

import "server-only";

/** One dealt flashcard: its item, the card's answers so far (for its come-back times) and its pack note. */
export type StudyCard = {
  itemId: string;
  answers: CardAnswer[];
  note: string | null;
};

const dealSchema = z.strictObject({
  packId: z.string().refine(isPackId),
  set: z.enum(STUDY_SETS),
  direction: z.enum(DIRECTIONS),
  difficulty: z.enum(DIFFICULTIES),
  /** SCENE's scene. */
  sceneId: z.string().max(64).optional(),
  /** MISSED's items, from a game over's STUDY MISSED. */
  missedIds: z.array(z.string().max(64)).max(STUDY.missedMax).optional(),
});

/** The ids a study set deals, before the cards are made. */
async function dealtIds(
  userId: string,
  deal: z.infer<typeof dealSchema>,
  rows: Awaited<ReturnType<typeof readAnswerRows>>,
): Promise<string[] | null> {
  const { packId, set, direction, difficulty, sceneId, missedIds } = deal;

  switch (set) {
    case "due":
      return dueIdsOf(dueCards(rows, new Date()), [direction]).slice(
        0,
        STUDY.dueSession,
      );

    case "new":
      return shuffle(
        newWordIds(
          await loadPack(packId),
          await readAnsweredIds(userId, packId),
          difficulty,
        ),
      ).slice(0, STUDY.newSession);

    case "scene": {
      const scene = (await loadScenes(packId)).find((x) => x.id === sceneId);

      return scene ? shuffle(sceneWordIds(scene)) : null;
    }

    case "missed":
      return missedIds
        ? shuffle(missedStudyIds(await loadPack(packId), missedIds))
        : null;

    default: {
      const unhandled: never = set;

      throw new Error(`Unknown study set ${String(unhandled)}`);
    }
  }
}

/**
 * A session's cards from one study set (#764): DUE deals its due cards in
 * the direction's prompt kind, most at risk first, up to `STUDY.dueSession`;
 * NEW WORDS deals `STUDY.newSession` never-answered words of the difficulty,
 * shuffled; SCENE deals all of a scene's words, and MISSED every missed
 * word it is handed that the pack has, shuffled. Null for a
 * request that doesn't read.
 */
export async function readStudyDeal(
  userId: string,
  input: unknown,
): Promise<StudyCard[] | null> {
  const parsed = dealSchema.safeParse(input);

  if (!parsed.success) {
    return null;
  }

  const { packId, direction } = parsed.data;
  const [rows, notes] = await Promise.all([
    readAnswerRows(userId, packId),
    readWordNotes(packId),
  ]);
  const ids = await dealtIds(userId, parsed.data, rows);

  if (!ids) {
    return null;
  }

  const byCard = Map.groupBy(
    rows.filter((r) => r.promptKind === direction),
    (r) => r.itemId,
  );

  return ids.map((itemId) => ({
    itemId,
    answers: (byCard.get(itemId) ?? []).map(cardAnswerOf),
    note: notes.get(itemId) ?? null,
  }));
}
