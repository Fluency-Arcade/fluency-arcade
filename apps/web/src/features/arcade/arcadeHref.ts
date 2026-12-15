import type { ArcadeGame } from "@fluency-arcade/core/features/arcade/arcadeGames";

/** Where a game's ARCADE card opens: Wordbies' own page, or the game runner at the game's ready screen. */
export const arcadeHref = (game: ArcadeGame): string =>
  game === "wordbies" ? "/wordbies" : `/play?game=${game}`;
