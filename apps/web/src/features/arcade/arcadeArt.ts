import type { ArcadeGame } from "@fluency-arcade/core/features/arcade/arcadeGames";

import a from "./arcade.module.css";

/**
 * Each game's picture in the card art sheet (`public/brand/arcade/cards.png`),
 * as classes to put beside `a.art`: on its ARCADE card and its language game
 * pages (#895).
 */
export const ARCADE_ART = {
  wordbies: a.artWordbies,
  "typing-race": a.artAvalanche,
  listening: a.artDance,
  numbers: a.artTicket,
  "letter-soup": a.artSoup,
  "red-pen": a.artPen,
  "road-signs": a.artSigns,
} satisfies Record<ArcadeGame, string>;
