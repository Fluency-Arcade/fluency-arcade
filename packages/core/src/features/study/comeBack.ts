/**
 * How long until a card comes back, as its rating button shows it (#764):
 * "<10m", "10m", "3h", "4d", "2mo", "1y".
 */
export type ComeBack =
  | { unit: "soon" }
  | { unit: "minutes" | "hours" | "days" | "months" | "years"; n: number };

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** The wait of `ms` in the largest unit under it; under 10 minutes is "soon". */
export function comeBackIn(ms: number): ComeBack {
  if (ms < 10 * MINUTE) {
    return { unit: "soon" };
  }

  if (ms < HOUR) {
    return { unit: "minutes", n: Math.round(ms / MINUTE) };
  }

  if (ms < DAY) {
    return { unit: "hours", n: Math.round(ms / HOUR) };
  }

  if (ms < 30 * DAY) {
    return { unit: "days", n: Math.round(ms / DAY) };
  }

  if (ms < 365 * DAY) {
    return { unit: "months", n: Math.round(ms / (30 * DAY)) };
  }

  return { unit: "years", n: Math.round(ms / (365 * DAY)) };
}
