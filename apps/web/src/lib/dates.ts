import { timeLeft } from "@fluency-arcade/core/features/daily/daily";

import type { Translator } from "../i18n/translator.ts";

/**
 * Time left in `ms`, rounded down: whole hours ("5h"), or minutes ("12m") under
 * an hour. Hand-written over `Intl.DurationFormat`, which is missing from
 * older Safari and from TypeScript's lib; the short forms are interface text.
 */
export function timeLeftText(ms: number, t: Translator): string {
  const left = timeLeft(ms);

  return "hours" in left
    ? t("daily.hours", { h: left.hours })
    : t("daily.minutes", { m: left.minutes });
}

/** The same time left spelled out for screen readers ("5 hours", "12 minutes"). */
export function timeLeftLabel(ms: number, t: Translator): string {
  const left = timeLeft(ms);

  return "hours" in left
    ? t("daily.hoursAria", { h: left.hours })
    : t("daily.minutesAria", { m: left.minutes });
}
