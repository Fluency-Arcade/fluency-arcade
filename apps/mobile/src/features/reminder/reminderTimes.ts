/** The daily reminder's local hour: 7pm (Matt, #521; choosing it is #573). */
const HOUR = 19;

/** How many days ahead the reminders are scheduled; the app re-schedules them each time it comes to the front. */
const DAYS = 7;

/**
 * When the daily reminder is due: 19:00 local on each of the next 7 days,
 * today's left out once it has passed or today's daily is done. One-off
 * times, not a repeating trigger, so a done day can be skipped.
 */
export function reminderTimes(now: Date, doneToday: boolean): Date[] {
  return Array.from(
    { length: DAYS },
    (_, day) =>
      new Date(now.getFullYear(), now.getMonth(), now.getDate() + day, HOUR),
  ).filter((time, day) => day > 0 || (!doneToday && time > now));
}
