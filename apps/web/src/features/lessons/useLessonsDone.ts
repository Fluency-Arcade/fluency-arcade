import {
  type LessonsDone,
  lessonsDoneKey,
  parseLessonsDone,
  withLessonDone,
} from "@fluency-arcade/core/features/lessons/lessonsDone";
import type { Topic } from "@fluency-arcade/core/packs/topics";
import { useSyncExternalStore } from "react";

import { useScreenAccount } from "@/components/ScreenAccount";

/*
 * Done lessons live in this browser only, like the settings (#1299, ADR
 * 0011): one stored value per pack and player. Hand-rolled as
 * `storedSetting` is, and for the same reason: browser storage has no change
 * event in its own tab, and `useSyncExternalStore` needs a subscribe.
 * `storedSetting` itself holds one of a few fixed values under one key.
 */

/** The subscribers `useSyncExternalStore` needs. */
const listeners = new Set<() => void>();
/** What was written this page load, by key, kept in case storage refuses the write. */
const written = new Map<string, string>();

function read(key: string): string | null {
  const kept = written.get(key);

  if (kept != null) {
    return kept;
  }

  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);

  // Another tab finished a lesson: its value is the newer one.
  const onStorage = (e: StorageEvent) => {
    if (e.key != null) {
      written.delete(e.key);
    }

    onChange();
  };

  window.addEventListener("storage", onStorage);

  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

function write(key: string, value: string) {
  written.set(key, value);

  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Private window or blocked storage: the lesson stays done until the page closes.
  }

  for (const l of listeners) {
    l();
  }
}

/** The server has no browser storage: undefined, told apart from a browser that keeps none (null). */
const notKnown = () => undefined;

/**
 * The player's done lessons in a pack, as this browser keeps them: the
 * guest's, or the signed-in account's own (`lessonsDoneKey`). `known` is
 * false on the server and while the page hydrates, when `done` is empty.
 * `finish` adds a lesson.
 */
export function useLessonsDone(packId: string): {
  done: LessonsDone;
  known: boolean;
  finish: (topic: Topic, n: number) => void;
} {
  const { user } = useScreenAccount();
  const key = lessonsDoneKey(packId, user?.id ?? null);
  const raw = useSyncExternalStore(subscribe, () => read(key), notKnown);
  const done = parseLessonsDone(raw ?? null);

  return {
    done,
    known: raw !== undefined,
    finish: (topic, n) =>
      write(
        key,
        JSON.stringify(withLessonDone(parseLessonsDone(read(key)), topic, n)),
      ),
  };
}
