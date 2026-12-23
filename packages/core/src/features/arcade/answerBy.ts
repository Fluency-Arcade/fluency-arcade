/**
 * How each arcade game is answered (#839): the steps its ANSWER BY chip
 * offers and the way a round is answered. Plain functions; relative imports
 * keep it loadable by `node --test`.
 */
import { ANSWER_BY } from "../../config/game.ts";
import type { RaceText } from "../../game/minigames/typing-race/raceText.ts";
import type { AnswerBy } from "../../game/types.ts";
import { type ArcadeGame, ownOrShared } from "./arcadeGames.ts";

/** The arcade games answered by the player's choice: Ticket office is answered by its difficulty (#1248). */
type AnswerByGame = Exclude<ArcadeGame, "numbers">;

/**
 * The ways a game can be answered with this text: Avalanche run is typed
 * only; Wordbies and Dance-off's words typed or picked; Dance-off's
 * sentences built from tiles too.
 */
export function answerBySteps(
  game: AnswerByGame,
  text: RaceText,
): readonly AnswerBy[] {
  if (game === "typing-race") {
    return ["type"];
  }

  return game === "listening" && text === "sentences"
    ? ANSWER_BY
    : ["type", "pick"];
}

/** The way a game is answered: the remembered one (null before the player first sets it) where the game offers it with this text, else TYPE. */
export const answerBy = (
  game: AnswerByGame,
  text: RaceText,
  remembered: string | null,
): AnswerBy => ownOrShared(remembered, answerBySteps(game, text), "type");
