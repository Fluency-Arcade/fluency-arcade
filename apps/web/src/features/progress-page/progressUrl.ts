import type { Breakdown } from "@fluency-arcade/core/features/progress-page/breakdown";
import type { ProgressWindow } from "@fluency-arcade/core/features/progress-page/progressSeries";

/** The Progress page's address; 4 WEEKS and GAME, the defaults, are left out. */
export function progressHref(window: ProgressWindow, by: Breakdown = "game") {
  const query = new URLSearchParams([
    ...(window === "4w" ? [] : [["window", window]]),
    ...(by === "game" ? [] : [["by", by]]),
  ]).toString();

  return query ? `/wordbook/progress?${query}` : "/wordbook/progress";
}
