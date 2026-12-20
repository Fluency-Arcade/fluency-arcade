/**
 * The scene's room (#1115): how far apart, as shares of the walk, two
 * Wordbies and two tags at one level must stand so they never touch. Each
 * app measures its scene in pixels and sends it (`room`); core keeps only
 * plain numbers. Relative imports keep it loadable by `node --test`.
 */
import { WORDBIES } from "../../config/game.ts";
import type { Wordbie } from "./wordbies.ts";

export interface Room {
  /** The share of its walk the last Wordbie to set off walks before the next may follow. */
  gapShare: number;
  /** Two Wordbies closer than this share of the walk have tags that would meet at one level. */
  tagShare: number;
}

/** Before the scene sends its size: no wait, and tags close by `tagNear` alone. */
export const noRoom: Room = { gapShare: 0, tagShare: WORDBIES.tagNear };

/**
 * The room of a scene whose walk, Wordbie and widest tag are these many
 * pixels wide; null when it has no walk to give, or a size didn't measure (a
 * browser without `@property` reads its CSS lengths as NaN).
 */
export function roomFor(walk: number, wordbie: number, tag: number) {
  if (![walk, wordbie, tag].every(Number.isFinite) || walk <= 0) {
    return null;
  }

  return {
    gapShare: (wordbie + WORDBIES.roomPx) / walk,
    tagShare: (tag + WORDBIES.roomPx) / walk,
  };
}

/**
 * Whether the last Wordbie to set off has walked clear of the scene's right
 * edge by `at`. A wave's Wordbies all walk at one speed and waves never mix,
 * so neighbours that set off clear stay clear.
 */
export function walkedClear(
  walking: readonly Wordbie[],
  room: Room,
  at: number,
): boolean {
  const last = walking.at(-1);

  return !last || at - last.spawnAt >= room.gapShare * last.walkMs;
}
