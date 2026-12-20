import { DIFFICULTIES } from "@fluency-arcade/core/config/game";
import { sentenceCounts } from "@fluency-arcade/core/features/study/studyExercises";
import {
  justMetStudyIds,
  learningStudyIds,
  newWordIds,
  solidStudyIds,
  troubleStudyIds,
} from "@fluency-arcade/core/features/study/studySets";
import {
  dueDecks,
  type StudyShelf,
  wordbookItemCount,
} from "@fluency-arcade/core/features/study/studyShelf";
import { answerTimeMs } from "@fluency-arcade/core/features/wordbook/dueToday";
import { isPackId, loadPack } from "@fluency-arcade/core/packs/index";
import { cacheLife, cacheTag } from "next/cache";

import { currentUserId } from "../../../../server/auth";
import { WORDBOOK_TAG } from "../../../wordbook/server/wordbookPage";
import { readAnsweredIds } from "./answered";
import { readAnswerRows } from "./due";

import "server-only";

/**
 * An account's study screen in one pack (#764), as `/study` and the hub's
 * STUDY card show it and the mobile app reads it (`GET
 * /api/packs/[packId]/study`, #780). Null for a pack the server doesn't
 * know.
 */
export async function readStudyShelf(
  userId: string,
  packId: string,
): Promise<StudyShelf | null> {
  if (!isPackId(packId)) {
    return null;
  }

  const [rows, answered, pack] = await Promise.all([
    readAnswerRows(userId, packId),
    readAnsweredIds(userId, packId),
    loadPack(packId),
  ]);
  const now = new Date();
  const due = dueDecks(rows, now);
  const [easy, normal, hard] = DIFFICULTIES.map((d) =>
    newWordIds(pack, answered, d),
  );
  const deckOf = (ids: readonly string[]) => ({
    words: ids.length,
    sentences: sentenceCounts(pack, ids),
  });

  return {
    due,
    items: wordbookItemCount(rows),
    dueSentences: {
      toTarget: sentenceCounts(pack, due.toTarget.due),
      toBase: sentenceCounts(pack, due.toBase.due),
    },
    answerMs: answerTimeMs(rows, now),
    newWords: { easy: easy.length, normal: normal.length, hard: hard.length },
    newSentences: {
      easy: sentenceCounts(pack, easy),
      normal: sentenceCounts(pack, normal),
      hard: sentenceCounts(pack, hard),
    },
    trouble: deckOf(troubleStudyIds(pack, rows)),
    learning: deckOf(learningStudyIds(pack, rows, now)),
    justMet: deckOf(justMetStudyIds(pack, rows, now)),
    solid: deckOf(solidStudyIds(pack, rows, now)),
  };
}

/**
 * The signed-in account's study screen in one pack (`readStudyShelf`), for
 * `/study`. Null for a guest or a pack the server doesn't know. Kept like
 * the Wordbook (`WORDBOOK_TAG`), so a session recorded brings the counts up
 * to date.
 */
export async function loadStudyShelf(
  packId: string,
): Promise<StudyShelf | null> {
  "use cache: private";
  cacheLife("minutes");
  cacheTag(WORDBOOK_TAG);

  const userId = await currentUserId();

  return userId ? readStudyShelf(userId, packId) : null;
}
