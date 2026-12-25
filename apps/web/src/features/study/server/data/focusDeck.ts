import {
  type StudyDeck,
  studyDeckOf,
} from "@fluency-arcade/core/features/study/studyExercises";
import type { FocusSet } from "@fluency-arcade/core/features/study/studySets";
import { mixedUpIds } from "@fluency-arcade/core/features/wordbook/mixedUp";
import { slipIds } from "@fluency-arcade/core/features/wordbook/oneLetterOff";
import { slowWordIds } from "@fluency-arcade/core/features/wordbook/slowWords";
import { isPackId, loadPack } from "@fluency-arcade/core/packs/index";
import { cacheLife, cacheTag } from "next/cache";

import { currentUserId } from "../../../../server/auth";
import { readRecentRows } from "../../../wordbook/server/data/recentRows";
import { WORDBOOK_TAG } from "../../../wordbook/server/wordbookPage";

import "server-only";

/**
 * A FOCUS TODAY deck's words for an account in one pack, worst first, as
 * its row counts them (`mixedUpIds`, `slowWordIds`, `slipIds`), worked out on read
 * from the last days of its round log.
 */
export async function readFocusDeck(
  userId: string,
  packId: string,
  deck: FocusSet,
): Promise<string[]> {
  const now = new Date();
  const [pack, rows] = await Promise.all([
    loadPack(packId),
    readRecentRows(userId, packId, now),
  ]);

  switch (deck) {
    case "mixed":
      return mixedUpIds(pack, rows, now);
    case "slow":
      return slowWordIds(pack, rows, now);
    case "slips":
      return slipIds(pack, rows, now);
  }
}

/**
 * A FOCUS TODAY deck (`readFocusDeck`) as study mode deals it, for the
 * mobile app's study shelf route (#1213); null for a pack the server
 * doesn't know.
 */
export async function readFocusStudyDeck(
  userId: string,
  packId: string,
  deck: FocusSet,
): Promise<StudyDeck | null> {
  if (!isPackId(packId)) {
    return null;
  }

  const [pack, itemIds] = await Promise.all([
    loadPack(packId),
    readFocusDeck(userId, packId, deck),
  ]);

  return studyDeckOf(pack, itemIds);
}

/**
 * The signed-in account's FOCUS TODAY deck (`readFocusDeck`), for
 * `/study/session?deck=mixed`, `?deck=slow` and `?deck=slips`; none for a guest. Kept like
 * the Wordbook (`WORDBOOK_TAG`), so a session recorded brings it up to date.
 */
export async function loadFocusDeck(
  packId: string,
  deck: FocusSet,
): Promise<string[]> {
  "use cache: private";
  cacheLife("minutes");
  cacheTag(WORDBOOK_TAG);

  const userId = await currentUserId();

  return userId ? readFocusDeck(userId, packId, deck) : [];
}
