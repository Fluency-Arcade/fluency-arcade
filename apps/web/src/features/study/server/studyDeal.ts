import {
  DIFFICULTIES,
  DIRECTIONS,
  STUDY,
} from "@fluency-arcade/core/config/game";
import { sceneWordIds } from "@fluency-arcade/core/features/story/scenes";
import type { StudyCard } from "@fluency-arcade/core/features/study/flashcards";
import {
  exerciseDeal,
  STUDY_EXERCISES,
} from "@fluency-arcade/core/features/study/studyExercises";
import {
  justMetStudyIds,
  learningStudyIds,
  missedStudyIds,
  newWordIds,
  solidStudyIds,
  STUDY_SETS,
  troubleStudyIds,
} from "@fluency-arcade/core/features/study/studySets";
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

const dealSchema = z.strictObject({
  packId: z.string().refine(isPackId),
  set: z.enum(STUDY_SETS),
  direction: z.enum(DIRECTIONS),
  difficulty: z.enum(DIFFICULTIES),
  /** SCENE's scene. */
  sceneId: z.string().max(64).optional(),
  /** MISSED's items, from a game over's STUDY MISSED. */
  missedIds: z.array(z.string().max(64)).max(STUDY.missedMax).optional(),
  /** The exercise STUDY plays; Flashcards when left out. A sentence drill deals only the words it can ask (#882). */
  exercise: z.enum(STUDY_EXERCISES).optional(),
});

/** The ids a study set deals as its exercise, before the cards are made. */
async function dealtIds(
  userId: string,
  deal: z.infer<typeof dealSchema>,
  rows: Awaited<ReturnType<typeof readAnswerRows>>,
): Promise<string[] | null> {
  const { packId, set, direction, difficulty, sceneId, missedIds } = deal;
  const pack = await loadPack(packId);
  const dealOf = (ids: readonly string[], size?: number) =>
    exerciseDeal(deal.exercise ?? "flashcards", pack, ids, size);

  switch (set) {
    case "due":
      return dealOf(
        dueIdsOf(dueCards(rows, new Date()), [direction]),
        STUDY.dueSession,
      );

    case "new":
      return dealOf(
        shuffle(
          newWordIds(pack, await readAnsweredIds(userId, packId), difficulty),
        ),
        STUDY.newSession,
      );

    case "trouble":
      return dealOf(troubleStudyIds(pack, rows), STUDY.dueSession);

    case "learning":
      return dealOf(learningStudyIds(pack, rows, new Date()), STUDY.dueSession);

    case "justMet":
      return dealOf(justMetStudyIds(pack, rows, new Date()), STUDY.dueSession);

    case "solid":
      return dealOf(solidStudyIds(pack, rows, new Date()), STUDY.dueSession);

    case "scene": {
      const scene = (await loadScenes(packId)).find((x) => x.id === sceneId);

      return scene ? dealOf(shuffle(sceneWordIds(scene))) : null;
    }

    case "missed":
      return missedIds
        ? dealOf(shuffle(missedStudyIds(pack, missedIds)))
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
 * shuffled; TROUBLE WORDS deals the worst trouble words and LEARNING the
 * soonest due LEARNING items, JUST MET (the NEW label's) and SOLID the most
 * recently answered of theirs, each up to `STUDY.dueSession` and in either
 * direction; SCENE deals all of a scene's words, and MISSED every missed
 * word it is handed that the pack has, shuffled. Gap Guard and Sentence
 * building deal the same way from the set's words they can ask (#882).
 * Null for a request that doesn't read.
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
