import { gameHref } from "@fluency-arcade/core/game/gamePaths";
import {
  type MinigameId,
  practiceWayOf,
} from "@fluency-arcade/core/game/minigames/shared/ids";
import type { PromptKind } from "@fluency-arcade/core/game/types";

/** A way to practise: the prompt kind of a minigame with a direction, or a minigame without one by id. */
export type PracticeKind = PromptKind | MinigameId;

/** A practice the Wordbook, a hub tip or a study deck's drill started: its way, the items it asks, and where BACK goes. */
export type Practice = {
  kind: PracticeKind;
  /** The Wordbook's focus items, asked exactly; null for every missed item of that way (the hub tip's chooser). */
  itemIds: readonly string[] | null;
  /** Where the game's BACK goes: the ARCADE page, or study mode (with its linked deck) for a drill it started (#786). */
  back: "/arcade" | `/study/session${"" | `?${string}`}`;
};

/**
 * The practice, handed from the Wordbook, the hub or study mode to the game runner in
 * memory during a client-side navigation, so the practice duel is the first
 * thing shown. Lost on a reload, which shows the game's ready screen.
 */
let practice: Practice | null = null;

/** Called as a practice link navigates to the game runner (`practiceHref`). */
export function startPractice(
  kind: PracticeKind,
  itemIds: readonly string[] | null = null,
  back: Practice["back"] = "/arcade",
) {
  practice = { kind, itemIds, back };
}

/** The practice, once: later calls return null until the next startPractice. */
export function takePractice(): Practice | null {
  const taken = practice;

  practice = null;

  return taken;
}

/** Where a practice link goes: the way's minigame, at its own address. */
export const practiceHref = (kind: PracticeKind): string =>
  gameHref(practiceWayOf(kind).minigame);
