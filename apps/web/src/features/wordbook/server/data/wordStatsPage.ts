import { labelItems } from "@fluency-arcade/core/features/wordbook/wordbookLabels";
import { cacheLife, cacheTag } from "next/cache";

import { currentUserId } from "../../../../server/auth";
import { WORDBOOK_TAG } from "../wordbookPage";
import { readWordbookItem } from "./wordbookDetail";

import "server-only";

/**
 * One item's word stats page (#647) for the signed-in account: its round
 * log (newest first), all-time counts, label and when it was last
 * answered, as of `at`. Null for a guest, who is asked to sign in;
 * "unknown" for an unknown pack or item, or one the account never answered
 * or only typed in Typing race (which has no label, so the Wordbook leaves
 * it out), which is not found.
 * Kept like the Wordbook's page reads: the range and chosen games are cut
 * from it on each render, so switching them reads nothing again.
 */
export async function loadWordStats(packId: string, itemId: string) {
  "use cache: private";
  cacheLife("minutes");
  cacheTag(WORDBOOK_TAG);

  const userId = await currentUserId();

  if (!userId) {
    return null;
  }

  const read = await readWordbookItem(userId, packId, itemId);
  const last = read?.rounds.at(0);

  if (!read || !last) {
    return "unknown" as const;
  }

  const at = new Date();
  const answers = read.rounds.map((r) => ({
    itemId,
    promptKind: r.kind,
    outcome: r.outcome,
    at: r.at,
    rating: r.rating,
  }));

  const label = labelItems(answers, at).at(0)?.label;

  if (!label) {
    return "unknown" as const;
  }

  return {
    rounds: read.rounds,
    right: read.detail.right,
    total: read.detail.total,
    label,
    lastAt: last.at,
    at,
  };
}

/** A word stats page's data for an account, as `loadWordStats` reads it. */
export type WordStatsData = Exclude<
  Awaited<ReturnType<typeof loadWordStats>>,
  null | "unknown"
>;
