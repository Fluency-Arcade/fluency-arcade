import { utcDay } from "@fluency-arcade/core/features/daily/daily";

/** The daily reminder's local hour: 7pm (Matt, #521; choosing it is #573). */
const HOUR = 19;

/** How many days ahead the reminders are scheduled; the app re-schedules them each time it comes to the front. */
const DAYS = 7;

/**
 * When the daily reminder is due: 19:00 local on each of the next 7 days,
 * left out once it has passed or when it falls on `doneDay`, the UTC day of
 * the daily last known done (null for none). The daily changes at 00:00 UTC,
 * so far from UTC tonight's 19:00 can be for another daily than the one just
 * done. One-off times, not a repeating trigger, so a done day can be skipped.
 */
export function reminderTimes(now: Date, doneDay: string | null): Date[] {
  return Array.from(
    { length: DAYS },
    (_, day) =>
      new Date(now.getFullYear(), now.getMonth(), now.getDate() + day, HOUR),
  ).filter((time) => time > now && utcDay(time) !== doneDay);
}
