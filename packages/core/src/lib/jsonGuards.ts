/*
 * The mobile app reads the web's routes' JSON with these guards rather than
 * zod, as the web reads its stats route: what came over the wire is
 * checked, and its days (strings in JSON) are dates again.
 */

export const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null;

export const isCount = (v: unknown): v is number => typeof v === "number";

/** A day sent as an ISO string, as a date; null for anything else. */
export function dayOf(v: unknown): Date | null {
  const day = typeof v === "string" ? new Date(v) : null;

  return day && !Number.isNaN(day.getTime()) ? day : null;
}

/** Every item of `v` read by `read`; null when `v` isn't a list or one doesn't read. */
export function listFromJson<T>(v: unknown, read: (item: unknown) => T | null) {
  if (!Array.isArray(v)) {
    return null;
  }

  const items = v.map(read);

  return items.some((i) => i === null) ? null : items.filter((i) => i !== null);
}
