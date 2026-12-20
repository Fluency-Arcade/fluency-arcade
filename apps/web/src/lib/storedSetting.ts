import { useSyncExternalStore } from "react";

/** A setting's allowed values: a fixed list, or a check for values that depend on the pack (a grammar point's id). */
type Allowed<T extends string> = readonly T[] | ((raw: string) => raw is T);

/** The stored value when it is an allowed value, else the fallback. */
export function pickSetting<T extends string>(
  raw: string | null,
  values: Allowed<T>,
  fallback: T,
): T {
  if (raw === null) {
    return fallback;
  }

  if (typeof values === "function") {
    return values(raw) ? raw : fallback;
  }

  return values.find((v) => v === raw) ?? fallback;
}

/**
 * A setting remembered in this browser only (ADR 0011): one of a few string
 * values, read and written inside try/catch so blocked storage falls back to
 * the default. Every screen that reads it sees a change at once, and so does
 * another tab.
 */
export function storedSetting<T extends string>(
  key: string,
  values: Allowed<T>,
  fallback: T,
) {
  /** The subscribers `useSyncExternalStore` needs; browser storage has no change event in its own tab. */
  const listeners = new Set<() => void>();
  /** The value set this page load, kept in case storage refuses the write. */
  let chosen: T | null = null;

  const read = (): T => {
    if (chosen) {
      return chosen;
    }

    try {
      return pickSetting(window.localStorage.getItem(key), values, fallback);
    } catch {
      return fallback;
    }
  };

  const subscribe = (onChange: () => void) => {
    listeners.add(onChange);

    const onStorage = (e: StorageEvent) => {
      if (e.key !== key) {
        return;
      }

      chosen = null;
      onChange();
    };

    window.addEventListener("storage", onStorage);

    return () => {
      listeners.delete(onChange);
      window.removeEventListener("storage", onStorage);
    };
  };

  const set = (value: T) => {
    chosen = value;

    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Private window or blocked storage: the setting lasts until the page closes.
    }

    for (const l of listeners) {
      l();
    }
  };

  /**
   * The server snapshot is the fallback, so static pages hydrate without a
   * mismatch. Declared out here: written inline in `useValue`, the React
   * Compiler hoists it out of this closure, where `fallback` is undefined.
   */
  const readFallback = () => fallback;

  /** Named `useValue`, not `use`: the React Compiler only treats a `useX` call as a hook. */
  const useValue = (): T => useSyncExternalStore(subscribe, read, readFallback);

  return { read, set, useValue, subscribe };
}
