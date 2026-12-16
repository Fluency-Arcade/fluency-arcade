import type { DailyStatus } from "@fluency-arcade/core/features/daily/daily";

/** Where `/daily` is: back to the hub, today's learn screen, or its quiz. */
export type DailyStep = "hub" | "learn" | "quiz";

/**
 * The daily challenge's step, from the status read on arrival, how many
 * items the day's set has and whether START QUIZ was pressed: a day already
 * done, or a pack with no set, goes back to the hub; otherwise the learn
 * screen comes first (nothing is kept for it), then the quiz.
 */
export function dailyStep(
  arrival: Pick<DailyStatus, "doneToday">,
  items: number,
  started: boolean,
): DailyStep {
  if (arrival.doneToday || items === 0) {
    return "hub";
  }

  return started ? "quiz" : "learn";
}

/**
 * The learn screen's item said after the one at `index` of `count`: the
 * next one while PLAY ALL (`all`) runs, none after the last or after an
 * item said from its own speaker.
 */
export function nextSaid(
  index: number,
  count: number,
  all: boolean,
): number | null {
  return all && index + 1 < count ? index + 1 : null;
}
