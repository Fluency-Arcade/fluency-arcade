import { padScore } from "@fluency-arcade/core/game/duel";

import type { AppArcadeGame } from "../../game/minigames/mobileMinigames.ts";

/** Where a game's ARCADE card goes: a Wordbies run, or the minigame's ready screen. */
export const arcadeRoute = (
  game: AppArcadeGame,
): "/wordbies" | `/play/${AppArcadeGame}` =>
  game === "wordbies" ? "/wordbies" : `/play/${game}`;

/**
 * A card's BEST plate: an account's best as four digits, Typing race's as
 * its words per minute; none until it loads, or for a guest (whose read
 * fails).
 */
export const bestPlate = (
  game: AppArcadeGame,
  best: number | undefined,
): { score: string; wpm: boolean } | null => {
  if (best === undefined) {
    return null;
  }

  const wpm = game === "typing-race";

  return { score: wpm ? String(best) : padScore(best), wpm };
};
