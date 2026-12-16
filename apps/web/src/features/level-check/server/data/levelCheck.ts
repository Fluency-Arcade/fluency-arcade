import { hasMadeUp } from "@fluency-arcade/core/packs/index";
import { eq } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { cookies } from "next/headers";

import { LEVEL_CHECK_COOKIE } from "@/features/level-check/levelCheckCookie";

import { getCurrentUser } from "../../../../server/data/user";
import { getDb } from "../../../../server/db";
import { duel } from "../../../../server/schema";
import { WORDBOOK_TAG } from "../../../wordbook/server/wordbookPage";

import "server-only";

/**
 * Whether the account has any game in its word history, in any pack, read
 * fresh: the mobile app asks it through `GET /api/duels` (#792).
 */
export async function readHasPlayed(userId: string): Promise<boolean> {
  const rows = await getDb()
    .select({ id: duel.id })
    .from(duel)
    .where(eq(duel.userId, userId))
    .limit(1);

  return rows.length > 0;
}

/**
 * `readHasPlayed`, private to this browser's router, and updated with the
 * Wordbook when a duel is recorded.
 */
async function hasPlayed(userId: string): Promise<boolean> {
  "use cache: private";
  cacheLife("minutes");
  cacheTag(WORDBOOK_TAG);

  return readHasPlayed(userId);
}

/**
 * Whether `/` shows the level check in place of the hub (#769): a signed-in
 * account with no game yet, on a pack with made-up words, in a browser
 * without the `wd-level-check` cookie. Guests never see it (ADR 0032).
 */
export async function levelCheckDue(packId: string): Promise<boolean> {
  const [user, jar] = await Promise.all([getCurrentUser(), cookies()]);

  if (!user || !hasMadeUp(packId) || jar.has(LEVEL_CHECK_COOKIE)) {
    return false;
  }

  return !(await hasPlayed(user.id));
}
