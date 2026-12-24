import { WORDBOOK } from "@fluency-arcade/core/config/game";
import type { WayRow } from "@fluency-arcade/core/features/wordbook/weakWay";
import { and, eq, gt } from "drizzle-orm";

import { getDb } from "../../../../server/db";
import { duel, roundResult } from "../../../../server/schema";

import "server-only";

/**
 * An account's rounds in one pack over TRIPS YOU UP's last days (#592),
 * each with its duel's game and how it was answered (#1210).
 */
export function readWayRows(
  userId: string,
  packId: string,
  now: Date,
): Promise<WayRow[]> {
  const since = new Date(now.getTime() - WORDBOOK.weakWayDays * 86_400_000);

  return getDb()
    .select({
      itemId: roundResult.itemId,
      promptKind: roundResult.promptKind,
      outcome: roundResult.outcome,
      at: roundResult.at,
      minigameId: duel.minigameId,
      answerBy: duel.answerBy,
    })
    .from(roundResult)
    .innerJoin(duel, eq(roundResult.duelId, duel.id))
    .where(
      and(
        eq(roundResult.userId, userId),
        eq(roundResult.packId, packId),
        gt(roundResult.at, since),
      ),
    );
}
