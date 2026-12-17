import { STUDY } from "@fluency-arcade/core/config/game";
import {
  GAME_SLUGS,
  type GameId,
  gameOfSlug,
} from "@fluency-arcade/core/game/gamePaths";

/** The game a MISSED set came from: Wordbies, a minigame, or the daily challenge. */
export type MissedFrom = GameId | "daily";

/** A game over's missed items, as STUDY MISSED hands them to study mode (#925). */
export type MissedSet = { itemIds: readonly string[]; from: MissedFrom };

/**
 * STUDY MISSED's address: study mode with MISSED's deck on these items.
 * The game is named by its address slug (`avalanche-run`), as in its own
 * address.
 */
export const studyMissedHref = (
  itemIds: readonly string[],
  from: MissedFrom,
): `/study?${string}` =>
  `/study?${new URLSearchParams({
    missed: itemIds.join(","),
    from: from === "daily" ? from : GAME_SLUGS[from],
  }).toString()}`;

/** `/study?missed=&from=` read back: null without items or a known game. */
export function missedOfParams(
  params: Partial<Record<"missed" | "from", string | string[] | undefined>>,
): MissedSet | null {
  const { missed, from } = params;

  if (typeof missed !== "string" || typeof from !== "string") {
    return null;
  }

  const itemIds = missed.split(",").filter(Boolean).slice(0, STUDY.missedMax);
  const game = from === "daily" ? from : gameOfSlug(from);

  return itemIds.length > 0 && game ? { itemIds, from: game } : null;
}
