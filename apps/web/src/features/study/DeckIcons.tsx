import type { StudyExercise } from "@fluency-arcade/core/features/study/studyExercises";
import type { StudySet } from "@fluency-arcade/core/features/study/studySets";

import s from "./study.module.css";

/** Each set's front card: DUE's in its yellow, NEW WORDS' in teal, LEARNING's, JUST MET's and SOLID's in their Wordbook label's colour, the missed ones' (TROUBLE WORDS, SCENE in story mode's red, MISSED) in red. */
const FRONT: Record<StudySet, string> = {
  due: "var(--accent)",
  new: "var(--player)",
  trouble: "var(--rival)",
  learning: "var(--accent-pale)",
  justMet: "var(--track)",
  solid: "var(--player-pale)",
  scene: "var(--rival)",
  missed: "var(--rival)",
};

/** The mark on a front card: NEW WORDS' dash, TROUBLE WORDS' "!", LEARNING's two of the Wordbook meter's three squares (#778), JUST MET's edge and one square, SOLID's tick (#1040). */
const MARK: Partial<Record<StudySet, string>> = {
  new: "M2 3h2v1h-2z",
  trouble: "M2 3h1v2h-1zM2 6h1v1h-1z",
  learning: "M1 4h1v1h-1zM3 4h1v1h-1z",
  // An ink edge round the pale NEW colour, so a lit JUST MET stands out more than a dim deck.
  justMet: "M0 2h6v1h-6zM0 6h6v1h-6zM0 3h1v3h-1zM5 3h1v3h-1zM2 4h1v1h-1z",
  solid: "M1 4h1v1h-1zM2 5h1v1h-1zM3 4h1v1h-1zM4 3h1v1h-1z",
};

/** A deck's pixel icon (board St58Kit): two stacked cards, the front one in its set's colour (`FRONT`) with its mark; dim on a guest's or an empty deck. */
export function DeckIcon({ set, lit }: { set: StudySet; lit: boolean }) {
  const mark = MARK[set];

  return (
    <svg
      viewBox="0 0 8 7"
      className={s.deckIcon}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path fill={lit ? "var(--ink)" : "#4e4670"} d="M2 0h6v5h-6z" />
      <path fill={lit ? FRONT[set] : "var(--muted)"} d="M0 2h6v5h-6z" />
      {mark && <path fill="var(--ink)" d={mark} />}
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

/** Each study exercise's pixel glyph (board Ex67CMenuDesk; Gap Guard's and Sentence building's in the same style, #882). */
const EXERCISE_GLYPHS: Record<StudyExercise, string> = {
  flashcards:
    "M2 0h6v1h-6zM2 1h1v1h-1zM7 1h1v1h-1zM0 2h6v1h-6zM7 2h1v1h-1zM0 3h1v1h-1zM5 3h1v1h-1zM7 3h1v1h-1zM0 4h1v1h-1zM2 4h2v1h-2zM5 4h3v1h-3zM0 5h1v1h-1zM5 5h1v1h-1zM0 6h6v1h-6z",
  "word-strike":
    "M0 0h8v1h-8zM0 1h1v1h-1zM2 1h1v1h-1zM4 1h1v1h-1zM6 1h2v1h-2zM0 2h8v1h-8zM0 3h2v1h-2zM3 3h1v1h-1zM5 3h1v1h-1zM7 3h1v1h-1zM0 4h8v1h-8zM0 5h1v1h-1zM2 5h4v1h-4zM7 5h1v1h-1zM0 6h8v1h-8z",
  "multiple-choice":
    "M0 0h3v1h-3zM5 0h3v1h-3zM0 1h1v1h-1zM2 1h1v1h-1zM5 1h3v1h-3zM0 2h3v1h-3zM5 2h3v1h-3zM0 4h3v1h-3zM5 4h3v1h-3zM0 5h1v1h-1zM2 5h1v1h-1zM5 5h1v1h-1zM7 5h1v1h-1zM0 6h3v1h-3zM5 6h3v1h-3z",
  "matching-pairs":
    "M0 0h2v1h-2zM6 0h2v1h-2zM0 1h2v1h-2zM6 1h2v1h-2zM2 2h1v1h-1zM5 2h1v1h-1zM3 3h2v1h-2zM2 4h1v1h-1zM5 4h1v1h-1zM0 5h2v1h-2zM6 5h2v1h-2zM0 6h2v1h-2zM6 6h2v1h-2z",
  // A sentence's lines, the middle one with its missing piece.
  "gap-guard":
    "M0 0h3v1h-3zM4 0h4v1h-4zM0 2h2v1h-2zM3 2h4v1h-4zM3 3h1v1h-1zM6 3h1v1h-1zM0 4h2v1h-2zM3 4h4v1h-4zM0 6h4v1h-4zM5 6h3v1h-3z",
  // A word tile lifted over the tiles already in place.
  "sentence-building":
    "M5 0h3v1h-3zM5 1h3v1h-3zM0 3h3v1h-3zM4 3h3v1h-3zM0 4h3v1h-3zM4 4h3v1h-3zM0 6h8v1h-8z",
};

export function ExerciseGlyph({ exercise }: { exercise: StudyExercise }) {
  return (
    <svg
      viewBox="0 0 8 7"
      className={s.exerciseGlyph}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path fill="currentColor" d={EXERCISE_GLYPHS[exercise]} />
    </svg>
  );
}

/** The ▾ beside STUDY that opens a deck's exercise list. */
export function CaretIcon() {
  return (
    <svg
      viewBox="0 0 5 3"
      className={s.caret}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path fill="currentColor" d="M0 0h5v1h-5zM1 1h3v1h-3zM2 2h1v1h-1z" />
    </svg>
  );
}

/** The play triangle on a story mode scene card's PLAY (board St58A*). */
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

/** A card stack with a down arrow, on the Anki export: a deck to download. */
export function AnkiDeckIcon() {
  return (
    <svg viewBox="0 0 11 11" shapeRendering="crispEdges" aria-hidden="true">
      <path fill="var(--muted)" d="M3 0h8v1h-8zM10 1h1v7h-1z" />
      <path
        fill="currentColor"
        d="M0 2h9v1h-9zM0 3h1v7h-1zM8 3h1v7h-1zM0 10h9v1h-9zM4 4h1v4h-1zM2 6h1v1h-1zM6 6h1v1h-1zM3 7h1v1h-1zM5 7h1v1h-1z"
      />
    </svg>
  );
}
