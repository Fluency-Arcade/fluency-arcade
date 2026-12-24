/**
 * How each arcade game with an ANSWER BY chip is answered (#839): the steps
 * the chip offers and the way a round is answered. Plain functions;
 * relative imports keep it loadable by `node --test`.
 */
import type { AnswerBy } from "../../game/types.ts";
import { type ArcadeGame, ownOrShared } from "./arcadeGames.ts";

/**
 * The arcade games answered by the player's choice: Ticket office and
 * Dance-off are answered by their difficulty (#1248, #1250).
 */
type AnswerByGame = Exclude<ArcadeGame, "numbers" | "listening">;

/** The ways a game can be answered: Avalanche run is typed only, Wordbies typed or picked. */
export const answerBySteps = (game: AnswerByGame): readonly AnswerBy[] =>
  game === "typing-race" ? ["type"] : ["type", "pick"];

/** The way a game is answered: the remembered one (null before the player first sets it) where the game offers it, else TYPE. */
export const answerBy = (
  game: AnswerByGame,
  remembered: string | null,
): AnswerBy => ownOrShared(remembered, answerBySteps(game), "type");
