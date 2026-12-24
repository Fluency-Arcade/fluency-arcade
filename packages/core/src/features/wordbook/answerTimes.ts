import { WORDBOOK } from "../../config/game.ts";
import type { StatsAnswer } from "./wordHistory.ts";

/** A game's typical speed: the median time of its timed right answers; null with none. */
export function typicalMs(
  answers: readonly Pick<StatsAnswer, "outcome" | "answerMs">[],
): number | null {
  const times = answers
    .flatMap((s) =>
      s.outcome === "correct" && s.answerMs !== null ? [s.answerMs] : [],
    )
    // `flatMap` makes a new array, so `sort` leaves the answers alone (React
    // Native's Hermes has no `toSorted`).
    .sort((a, b) => a - b);
  const mid = Math.floor(times.length / 2);
  const upper = times.at(mid);

  if (upper === undefined) {
    return null;
  }

  // An even count has no middle time: halfway between the two either side.
  return times.length % 2 === 1
    ? upper
    : ((times.at(mid - 1) ?? upper) + upper) / 2;
}

/** How high a right answer's time sits on a speed lanes chart, 0 (quickest) to 1 (slowest), clamped to the chart's range. */
export function answerHeight(ms: number): number {
  const { chartFastMs: fast, chartSlowMs: slow } = WORDBOOK;

  return Math.min(Math.max((ms - fast) / (slow - fast), 0), 1);
}
