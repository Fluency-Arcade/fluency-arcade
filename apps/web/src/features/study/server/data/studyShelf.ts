import { DIFFICULTIES } from "@fluency-arcade/core/config/game";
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

/** What the study screen's decks show: each direction's DUE deck, the account's average answer time for its ABOUT N MIN, and how many NEW WORDS each difficulty has. */
export type StudyShelf = {
  due: Record<Direction, DueDeck>;
  answerMs: number;
  newWords: Record<Difficulty, number>;
};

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
  const count = (d: Difficulty) => newWordIds(pack, answered, d).length;
  const now = new Date();

  return {
    due: dueDecks(rows, now),
    answerMs: answerTimeMs(rows, now),
    newWords: {
      easy: count(DIFFICULTIES[0]),
      normal: count(DIFFICULTIES[1]),
      hard: count(DIFFICULTIES[2]),
    },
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
