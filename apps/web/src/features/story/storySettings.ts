import {
  SETTING_KEYS,
  STORY_DIFFICULTIES,
} from "@fluency-arcade/core/config/game";
import { useSyncExternalStore } from "react";

import { storedSetting } from "../../lib/storedSetting";

/** The difficulty a scene's PLAY THE SCENE starts on: the one last picked in this browser, else Easy (ADR 0011). */
export const storyDifficulty = storedSetting(
  SETTING_KEYS.storyDifficulty,
  STORY_DIFFICULTIES,
  "easy",
);

/** A scene's steps that show a tick once opened: LISTEN and WORDS. */
export type SceneStep = "listen" | "words";

/** The steps opened this browser session, as "scene:step" words in session storage (#594: nothing about them is kept). */
const KEY = "word-duel:story-steps";

const listeners = new Set<() => void>();

/*
 * Hand-written: `storedSetting` keeps one of a few values in local storage,
 * across visits, and a step's tick lasts only this browser session.
 */
function readSeen(): string {
  try {
    return window.sessionStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}

const subscribe = (onChange: () => void) => {
  listeners.add(onChange);

  return () => {
    listeners.delete(onChange);
  };
};

/** Marks a scene's step as opened this session. */
export function markStep(sceneId: string, step: SceneStep) {
  const seen = readSeen().split(" ").filter(Boolean);
  const word = `${sceneId}:${step}`;

  if (seen.includes(word)) {
    return;
  }

  try {
    window.sessionStorage.setItem(KEY, [...seen, word].join(" "));
  } catch {
    // Blocked storage: the step shows no tick, which is all it costs.
  }

  for (const l of listeners) {
    l();
  }
}

const none = () => "";

/** Whether a scene's step was opened this session; false on the server and while hydrating. */
export const useStepSeen = (sceneId: string, step: SceneStep): boolean =>
  useSyncExternalStore(subscribe, readSeen, none)
    .split(" ")
    .includes(`${sceneId}:${step}`);
