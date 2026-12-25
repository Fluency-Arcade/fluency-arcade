import { interfaceLangInfo, isInterfaceLang } from "../i18n/interfaceLangs.ts";

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Whole days between a date and the day of `now`, by the player's local calendar.
 * Hand-written: the platform has no calendar-day difference until Temporal
 * ships in every browser, and plain ms / DAY_MS miscounts across midnight.
 */
function daysSince(d: Date, now = new Date()): number {
  const day = (x: Date) =>
    new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();

  return Math.max(0, Math.round((day(now) - day(d)) / DAY_MS));
}

/** The day words' interface text: an app's translator (next-intl's on the web, use-intl's in the mobile app), which reads these keys. */
type DayCopy = (
  key: "days.today" | "days.yesterday" | "days.ago",
  values?: Record<string, string | number>,
) => string;

/**
 * A day as TODAY, YESTERDAY or "3 DAYS AGO", from the interface text: not
 * `Intl.RelativeTimeFormat`, which the mobile app's JavaScript engine
 * (Hermes) doesn't have.
 */
export function dayText(d: Date, t: DayCopy): string {
  const n = daysSince(d);

  if (n === 0) {
    return t("days.today");
  }

  return n === 1 ? t("days.yesterday") : t("days.ago", { n });
}

/**
 * TODAY, or the short day and month in the interface language `lang`, as the
 * platform writes it ("21 NOV", "11月21日"), in its date locale where it has
 * one (English reads day first). A server page passes `now`, the
 * time its data was read, as Next.js won't prerender a fresh clock.
 */
export function dayDateText(
  d: Date,
  lang: string,
  t: DayCopy,
  now?: Date,
): string {
  if (daysSince(d, now) === 0) {
    return t("days.today");
  }

  const locale =
    (isInterfaceLang(lang) && interfaceLangInfo(lang).dateLocale) || lang;

  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
  })
    .format(d)
    .toUpperCase();
}
