import { utcDay } from "@fluency-arcade/core/features/daily/daily";

import { useClock } from "./useClock";

/**
 * The current UTC day, as a string that changes at 00:00 UTC while the page
 * is open. `serverNow` is the server's clock when it rendered the page: the
 * first render shows that, then the browser's.
 */
export function useUtcDay(serverNow: number): string {
  return utcDay(new Date(useClock(serverNow)));
}
