/**
 * The game over nudges after a level check (#769, ADR 0032): an offer to
 * move the difficulty after a game that was too easy or too tough. Plain
 * functions, loadable by `node --test`.
 */
import { DIFFICULTIES, LEVEL_CHECK } from "../../config/game.ts";
import type { Difficulty } from "../../game/types.ts";

/** A game over's offer to move the difficulty: up after a game that was too easy, down after a tough one. */
export interface LevelNudge {
  move: "up" | "down";
  to: Difficulty;
}

/**
 * The nudge a solo game over shows in the games after a check: with at
 * least `nudgeMinRounds` rounds, up at `nudgeUpShare` right or more, down at
 * `nudgeDownShare` or less, never past EASY or HARD; null otherwise.
 */
export function levelNudge(
  rounds: number,
  right: number,
  difficulty: Difficulty,
): LevelNudge | null {
  const at = DIFFICULTIES.indexOf(difficulty);

  if (rounds < LEVEL_CHECK.nudgeMinRounds) {
    return null;
  }

  const share = right / rounds;
  const up = share >= LEVEL_CHECK.nudgeUpShare && DIFFICULTIES.at(at + 1);
  const down =
    share <= LEVEL_CHECK.nudgeDownShare && at > 0 && DIFFICULTIES.at(at - 1);

  if (up) {
    return { move: "up", to: up };
  }

  return down ? { move: "down", to: down } : null;
}
