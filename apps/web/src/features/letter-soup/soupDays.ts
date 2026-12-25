import { SETTING_KEYS } from "@fluency-arcade/core/config/game";
import { utcDay } from "@fluency-arcade/core/features/daily/daily";
import {
  afterTodaysBowl,
  type SoupDays,
  soupDaysOf,
} from "@fluency-arcade/core/features/letter-soup/soupDaily";
import type { Difficulty } from "@fluency-arcade/core/game/types";
import { useSyncExternalStore } from "react";

/**
 * TODAY'S BOWL's days in this browser (#1290), per pack, for guests and
 * accounts alike: the day's result and the bowl streak are a setting of
 * this browser, like the game options (ADR 0011), never the account's. Read
 * and written inside try/catch, in `storedSetting`'s pattern, which keeps
 * one of a few values where this keeps a small JSON object.
 */
const keyOf = (packId: string) => `${SETTING_KEYS.soupDays}:${packId}`;

/** The subscribers `useSyncExternalStore` needs; browser storage has no change event in its own tab. */
const listeners = new Set<() => void>();
/** What was written this page load, kept in case storage refuses the write. */
const written = new Map<string, string>();

function read(packId: string): string | null {
  const kept = written.get(packId);

  if (kept !== undefined) {
    return kept;
  }

  try {
    return window.localStorage.getItem(keyOf(packId));
  } catch {
    // Blocked storage: no days kept, so every first run is TODAY'S BOWL.
    return null;
  }
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);

  const onStorage = (e: StorageEvent) => {
    if (e.key?.startsWith(SETTING_KEYS.soupDays)) {
      written.clear();
      onChange();
    }
  };

  window.addEventListener("storage", onStorage);

  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

/** Not read yet: the server's render, and the first one in the browser. */
const notRead = () => undefined;

/** The UTC day now: TODAY'S BOWL is counted in UTC, so every player's day turns at once. */
export const soupToday = (): string => utcDay(new Date());

/** The pack's days as this browser keeps them, and the UTC day they were read on. */
export interface KeptDays {
  today: string;
  days: SoupDays;
}

/**
 * The pack's days and today; undefined until they are read (the server
 * can't), so the sign shows neither TODAY'S BOWL nor a streak it doesn't
 * know. The store's snapshot is the day and the kept text as one string, so
 * it changes when either does.
 */
export function useSoupDays(packId: string): KeptDays | undefined {
  const snap = useSyncExternalStore(
    subscribe,
    () => `${soupToday()} ${read(packId) ?? ""}`,
    notRead,
  );

  if (snap === undefined) {
    return undefined;
  }

  const cut = snap.indexOf(" ");

  return {
    today: snap.slice(0, cut),
    days: soupDaysOf(snap.slice(cut + 1) || null),
  };
}

/** The pack's days as kept now, for a handler. */
export const readSoupDays = (packId: string): SoupDays =>
  soupDaysOf(read(packId));

/** A TODAY'S BOWL finished on `today` at this difficulty: kept, and every screen reading the days sees it. */
export function keepTodaysBowl(
  packId: string,
  today: string,
  difficulty: Difficulty,
) {
  const next = JSON.stringify(
    afterTodaysBowl(readSoupDays(packId), today, difficulty),
  );

  written.set(packId, next);

  try {
    window.localStorage.setItem(keyOf(packId), next);
  } catch {
    // Private window or blocked storage: the days last until the page closes.
  }

  for (const l of listeners) {
    l();
  }
}
