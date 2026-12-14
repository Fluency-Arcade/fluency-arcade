import type { DuelState } from "./duel.ts";

/** One square of a run's progress: an item (or YOU line) right, missed, being asked, or still to come. */
export type ProgressSquare = "right" | "missed" | "now" | "toCome";

/**
 * The progress of a run of a known length, one square per round: a daily
 * challenge's items, or a story game's YOU lines. A square fills as soon as
 * its round is resolved; the next is "now" only once it is asked or about to
 * be (the ready screen, the countdown), never during a band or at the end.
 */
export function progressSquares(
  state: Pick<DuelState, "dailyTotal" | "storyLines" | "rounds" | "phase">,
): ProgressSquare[] {
  const asking = state.phase !== "resolving" && state.phase !== "gameOver";

  const total = state.dailyTotal ?? state.storyLines ?? 0;

  return Array.from({ length: total }, (_, i) => {
    const played = state.rounds.at(i);

    if (played) {
      return played.reason === "correct" ? "right" : "missed";
    }

    return asking && i === state.rounds.length ? "now" : "toCome";
  });
}
