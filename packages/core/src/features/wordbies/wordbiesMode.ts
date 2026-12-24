/**
 * How a Wordbies run is played (#1252): answered by typing or by picking
 * from four, whether a typed Wordbie's tag fills in letters as it nears
 * Stik, and the difficulty whose times its waves keep. Relative imports
 * keep it loadable by `node --test`.
 */
import type { AnswerBy, Difficulty } from "../../game/types.ts";

export interface WordbiesMode {
  /** The difficulty whose walk and gap times its waves keep (`waveOf`). */
  pace: Difficulty;
  answerBy: Extract<AnswerBy, "type" | "pick">;
  /** Whether a typed Wordbie's tag fills in letters from half its walk (#663). */
  letters: boolean;
}

/**
 * The web's Wordbies at each difficulty: EASY picks from four, NORMAL types
 * with letters filling in, HARD types with none at NORMAL's pace.
 */
const MODES = {
  easy: { pace: "easy", answerBy: "pick", letters: false },
  normal: { pace: "normal", answerBy: "type", letters: true },
  hard: { pace: "normal", answerBy: "type", letters: false },
} as const satisfies Record<Difficulty, WordbiesMode>;

export const wordbiesMode = (difficulty: Difficulty): WordbiesMode =>
  MODES[difficulty];
