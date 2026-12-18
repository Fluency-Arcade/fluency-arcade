import { DIFFICULTIES } from "@fluency-arcade/core/config/game";
import {
  type SentenceCounts,
  sentenceCounts,
} from "@fluency-arcade/core/features/study/studyExercises";
import { newWordIds } from "@fluency-arcade/core/features/study/studySets";
import {
  type DueDeck,
  dueDecks,
} from "@fluency-arcade/core/features/study/studyShelf";
import { answerTimeMs } from "@fluency-arcade/core/features/wordbook/dueToday";
import type { Difficulty, Direction } from "@fluency-arcade/core/game/types";
import { isPackId, loadPack } from "@fluency-arcade/core/packs/index";
import { cacheLife, cacheTag } from "next/cache";

import { currentUserId } from "../../../../server/auth";
import { WORDBOOK_TAG } from "../../../wordbook/server/wordbookPage";
import { readAnsweredIds } from "./answered";
import { readAnswerRows } from "./due";

import "server-only";

/**
 * What the study screen's decks show: each direction's DUE deck, the
 * account's average answer time for its ABOUT N MIN, and how many NEW WORDS
 * each difficulty has; and for each, how many of those words each sentence
 * drill can ask (#882), the counts its deal goes by.
 */
export type StudyShelf = {
  due: Record<Direction, DueDeck>;
  dueSentences: Record<Direction, SentenceCounts>;
  answerMs: number;
  newWords: Record<Difficulty, number>;
  newSentences: Record<Difficulty, SentenceCounts>;
};

/**
 * The signed-in account's study screen in one pack (#764), for `/study`
 * and the hub's STUDY card. Null for a guest or a pack the server doesn't
 * know. Kept like the Wordbook (`WORDBOOK_TAG`), so a session recorded
 * brings the counts up to date.
 */
export async function loadStudyShelf(
  packId: string,
): Promise<StudyShelf | null> {
  "use cache: private";
  cacheLife("minutes");
  cacheTag(WORDBOOK_TAG);

  const userId = await currentUserId();

  if (!userId || !isPackId(packId)) {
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

  return {
    due,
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
  };
}
