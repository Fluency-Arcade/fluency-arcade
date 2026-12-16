import type { Direction } from "@fluency-arcade/core/game/types";

import type { Practice } from "@/features/study/practiceLink";

/**
 * A practice duel (from the hub tip's chooser, or a study deck's drill) asks
 * only the items that way can ask (the deck's dealt words, or the account's
 * missed items) and keeps no best; it is asked in the way picked, without
 * changing the saved direction.
 */
interface SoloPractice {
  direction: Direction;
  itemIds: readonly string[];
  /** Where BACK goes: the ARCADE page, or study mode for a drill it started. */
  back: Practice["back"];
}

/**
 * The game runner's view: the game named in the address, as its `run`th
 * run, and the practice it deals when a practice link opened it. Each new
 * run remounts the game, so it starts fresh at its ready screen.
 */
interface SoloView {
  run: number;
  practice?: SoloPractice;
}

type SoloViewAction =
  | { type: "practice"; practice: SoloPractice }
  /** The kept page is shown again by a link (not back or forward). */
  | { type: "newVisit" };

/** The view after a practice link lands, or the kept page is shown again by a link. */
export function soloView(view: SoloView, action: SoloViewAction): SoloView {
  // Coming back by a link starts afresh, and never shows a practice duel from an earlier visit.
  if (action.type === "newVisit") {
    return { run: view.run + 1 };
  }

  // Nothing left to practise (the counts were stale): the game, as a reload shows.
  if (action.practice.itemIds.length === 0) {
    return view;
  }

  return { run: view.run + 1, practice: action.practice };
}
