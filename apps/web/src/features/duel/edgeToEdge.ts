import type { GameId } from "@fluency-arcade/core/game/gamePaths";

/**
 * Whether a game's board runs edge to edge on a phone, with no side margin,
 * border or shadow around it, as the app's games do (#1168): Ticket office,
 * so its scene and ticket fit above the keyboard (#1217).
 */
export const edgeToEdge = (game: GameId | undefined): boolean =>
  game === "numbers";
