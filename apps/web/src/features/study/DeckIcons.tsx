import type { StudySet } from "@fluency-arcade/core/features/study/studySets";

import s from "./study.module.css";

/** A deck's pixel icon (board St58Kit): two stacked cards, NEW WORDS' with a mark, SCENE's in story mode's red; dim on a guest's or an empty deck. */
export function DeckIcon({ set, lit }: { set: StudySet; lit: boolean }) {
  const front = !lit
    ? "var(--muted)"
    : set === "due"
      ? "var(--accent)"
      : set === "new"
        ? "var(--player)"
        : "var(--rival)";

  return (
    <svg
      viewBox="0 0 8 7"
      className={s.deckIcon}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path fill={lit ? "var(--ink)" : "#4e4670"} d="M2 0h6v5h-6z" />
      <path fill={front} d="M0 2h6v5h-6z" />
      {set === "new" && <path fill="var(--ink)" d="M2 3h2v1h-2z" />}
    </svg>
  );
}

/** The padlock on a guest's deck. */
export function LockIcon() {
  return (
    <svg
      viewBox="0 0 5 6"
      className={s.lock}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path
        fill="#8a7fa6"
        d="M1 0h3v1h-3zM0 1h1v2h-1zM4 1h1v2h-1zM0 3h5v3h-5z"
      />
    </svg>
  );
}

/** WORDBOOK's pixel chevron. */
export function ChevronIcon() {
  return (
    <svg
      width="6"
      height="10"
      viewBox="0 0 4 7"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path
        fill="currentColor"
        d="M0 0h1v1h-1zM1 1h1v1h-1zM2 2h1v1h-1zM3 3h1v1h-1zM2 4h1v1h-1zM1 5h1v1h-1zM0 6h1v1h-1z"
      />
    </svg>
  );
}

/** The play triangle on a deck's STUDY (board St58A*). */
export function PlayIcon() {
  return (
    <svg
      className={s.playIcon}
      viewBox="0 0 4 7"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path
        fill="currentColor"
        d="M0 0h1v7h-1zM1 1h1v5h-1zM2 2h1v3h-1zM3 3h1v1h-1z"
      />
    </svg>
  );
}
