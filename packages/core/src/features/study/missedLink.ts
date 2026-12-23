/**
 * STUDY MISSED's address (#925): a game over's missed items as
 * `/study/session?missed=&from=`, and study mode reading them back, on the web and
 * in the phone app.
 */
import { STUDY } from "../../config/game.ts";
import { GAME_SLUGS, type GameId, gameOfSlug } from "../../game/gamePaths.ts";

/** The game a MISSED set came from: Wordbies, a minigame, or the daily challenge. */
export type MissedFrom = GameId | "daily";

/** A game over's missed items, as STUDY MISSED hands them to study mode (#925). */
export type MissedSet = { itemIds: readonly string[]; from: MissedFrom };

/**
 * STUDY MISSED's address: study mode with MISSED's deck on these items.
 * The game is named by its address slug (`avalanche-run`), as in its own
 * address. Built with `encodeURIComponent`, not `URLSearchParams`, which
 * React Native only partly polyfills on Hermes.
 */
export const studyMissedHref = (
  itemIds: readonly string[],
  from: MissedFrom,
): `/study/session?${string}` =>
  `/study/session?missed=${encodeURIComponent(itemIds.join(","))}&from=${encodeURIComponent(from === "daily" ? from : GAME_SLUGS[from])}`;

/** `/study/session?missed=&from=` read back: null without items or a known game. */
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
