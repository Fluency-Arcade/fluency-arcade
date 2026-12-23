import {
  answerTimeMs,
  dueItems,
} from "@fluency-arcade/core/features/wordbook/dueToday";
import { progressWeeks } from "@fluency-arcade/core/features/wordbook/progressWeeks";
import { troubleWords } from "@fluency-arcade/core/features/wordbook/troubleWords";
import { weakestTopic } from "@fluency-arcade/core/features/wordbook/weakestTopic";
import { weakWay } from "@fluency-arcade/core/features/wordbook/weakWay";
import type { WordbookBoards } from "@fluency-arcade/core/features/wordbook/wordbook";
import { labelItems } from "@fluency-arcade/core/features/wordbook/wordbookLabels";
import type { TimedAnswerRow } from "@fluency-arcade/core/game/fsrs/dueCards";
import {
  askableGaps,
  loadPack,
  packItems,
} from "@fluency-arcade/core/packs/index";

import { readAnswerRows } from "@/features/study/server/data/due";

import { readWayRows } from "./data/wayRows";

import "server-only";

/**
 * The account's round log in one pack and its labels: rounds of
 * items the pack doesn't know are left out, as the list leaves them out.
 * `answers` is the log when the caller has already started that read.
 */
async function readLabelled(
  userId: string,
  packId: string,
  now: Date,
  answers: Promise<TimedAnswerRow[]> = readAnswerRows(userId, packId),
) {
  const [pack, all] = await Promise.all([loadPack(packId), answers]);
  const known = new Set(packItems(pack).map((i) => i.id));
  const rows = all.filter((r) => known.has(r.itemId));

  return { pack, known, rows, items: labelItems(rows, now) };
}

/**
 * FOCUS TODAY and PROGRESS for an account in one pack (#599, #661, #1033, #592), for the
 * `/wordbook` page and the mobile app's Wordbook route (#691), worked out
 * from its round log on read with the Wordbook's labels: nothing is stored.
 * `answers` is the log when the caller has already started that read. The
 * caller has read the session and checked the pack.
 */
export async function readWordbookBoards(
  userId: string,
  packId: string,
  answers?: Promise<TimedAnswerRow[]>,
): Promise<WordbookBoards> {
  const now = new Date();
  const [{ pack, known, rows, items }, ways] = await Promise.all([
    readLabelled(userId, packId, now, answers),
    readWayRows(userId, packId, now),
  ]);

  return {
    weeks: progressWeeks(rows, now),
    today:
      items.length === 0
        ? null
        : {
            due: dueItems(items, rows),
            answerMs: answerTimeMs(rows, now),
            trouble: troubleWords(rows),
            weakTopic: weakestTopic(pack, rows, items),
            weakWay: weakWay(
              ways.filter((r) => known.has(r.itemId)),
              now,
              { gaps: askableGaps(pack).length > 0 },
            ),
          },
  };
}
