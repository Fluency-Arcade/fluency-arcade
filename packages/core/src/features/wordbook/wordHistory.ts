import type { Direction, PromptKind, Reason } from "../../game/types.ts";

/** One round from an item's round log, with the game and direction of its duel. */
export type LoggedRound = {
  at: Date;
  /** The duel's minigame id: a minigame's, or `wordbies` for its runs. */
  minigame: string;
  /** The duel's direction; null for minigames without one. */
  direction: Direction | null;
  kind: PromptKind;
  outcome: Reason;
  /** Null for a round that wasn't timed (too slow, or before times were kept). */
  answerMs: number | null;
  given: string | null;
};

/** One answer as the word stats route sends it: its day, game and direction, outcome and time. */
export type StatsAnswer = Pick<
  LoggedRound,
  "at" | "minigame" | "direction" | "outcome" | "answerMs"
>;
