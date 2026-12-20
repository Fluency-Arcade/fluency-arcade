import { FLASHCARDS_ID } from "@fluency-arcade/core/config/game";
import type { Reason } from "@fluency-arcade/core/game/types";
import { and, asc, desc, eq, ne } from "drizzle-orm";

import { getDb } from "../../../../server/db";
import { duel, roundResult } from "../../../../server/schema";

import "server-only";

/**
 * LAST GAME's game (#1090): the account's most recent game in one pack,
 * any but a flashcard session, and its rounds in the order played; null
 * before its first game. A practice duel (a study drill's among them) and a
 * game left before its game over are kept like any game, so they count too.
 */
export async function readLastGame(
  userId: string,
  packId: string,
): Promise<{
  minigameId: string;
  rounds: { itemId: string; outcome: Reason }[];
} | null> {
  const db = getDb();
  const last = (
    await db
      .select({ id: duel.id, minigameId: duel.minigameId })
      .from(duel)
      .where(
        and(
          eq(duel.userId, userId),
          eq(duel.packId, packId),
          ne(duel.minigameId, FLASHCARDS_ID),
        ),
      )
      .orderBy(desc(duel.endedAt))
      .limit(1)
  ).at(0);

  if (!last) {
    return null;
  }

  const rounds = await db
    .select({ itemId: roundResult.itemId, outcome: roundResult.outcome })
    .from(roundResult)
    .where(eq(roundResult.duelId, last.id))
    .orderBy(asc(roundResult.id));

  return { minigameId: last.minigameId, rounds };
}
