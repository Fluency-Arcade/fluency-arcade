import { DIFFICULTIES, STUDY } from "@fluency-arcade/core/config/game";
import {
  exerciseOpen,
  exerciseWords,
  playedExercise,
  STUDY_EXERCISES,
  type StudyDeck,
  type StudyExercise,
} from "@fluency-arcade/core/features/study/studyExercises";
import {
  directionOpen,
  openingWay,
  sessionSize,
  sizeMax,
  sizeMin,
  stepValue,
  STUDY_DIRECTIONS,
  type StudyDirection,
} from "@fluency-arcade/core/features/study/studyOptions";
import type { StudySet } from "@fluency-arcade/core/features/study/studySets";
import type { StudyShelf } from "@fluency-arcade/core/features/study/studyShelf";
import { type RefObject, useEffect, useEffectEvent, useState } from "react";
import { flushSync } from "react-dom";

import { keyOwnedElsewhere } from "@/lib/keys";

import { useSoloSettings } from "../arcade/soloSettings";
import { boardDeck, boardSets, studyBoth, studyType } from "./studyChoices";
import type { LinkedSet } from "./studyDealing";
import { studyDirection } from "./studyDirection";

/** The options board's rows, top to bottom (round 72 option A). */
const BOARD_ROWS = ["deck", "level", "direction", "size", "type"] as const;

export type BoardRow = (typeof BOARD_ROWS)[number];

/** What START plays: the deck, its direction, the exercise and how many cards. */
export type StudyChoice = {
  set: StudySet;
  direction: StudyDirection;
  type: StudyExercise;
  size: number;
};

/**
 * The options board's choices (#1090): DECK opens on the deck a link asks
 * for, else DUE when anything is due either way (DIRECTION then on a way
 * with cards due), else NEW WORDS, and only DECK's own arrows change it
 * after; SIZE opens at
 * `STUDY.size` (all of LAST GAME's words from a game over); DIRECTION and
 * TYPE are remembered, LEVEL is the shared difficulty. Each row steps
 * past the values it can't take now: an empty deck, a type the deck has
 * too few words for, BOTH under a drill. The ▶ cursor's row (`row`) takes
 * the keys while `keysOn` (signed in, no session open or being dealt): ↑/↓
 * move it, ←/→ step its value. `start` is the one START every path calls
 * (the button, Enter on the board or on SIZE), held back while the keys
 * are off or the deck is empty.
 * `deck` is null while the shelf is unknown (a failed read).
 */
export function useStudyBoard({
  shelf,
  linked,
  opening,
  keysOn,
  boardRef,
  onStart,
}: {
  shelf: StudyShelf | null;
  linked: LinkedSet | null;
  /** The deck a link asks for; null for DUE when anything is due, else NEW WORDS. */
  opening: StudySet | null;
  keysOn: boolean;
  /** The board, where keyboard focus follows the cursor. */
  boardRef: RefObject<HTMLElement | null>;
  onStart: (choice: StudyChoice) => void;
}) {
  const remembered = studyDirection.useValue();
  const both = studyBoth.useValue();
  const storedType = studyType.useValue();
  const { difficulty, setDifficulty } = useSoloSettings();
  // Fixed as the screen opens, from the shelf alone (no stored setting),
  // so no other row's step changes it.
  const [openedOn] = useState<StudySet>(
    () => opening ?? (shelf && shelf.dueDecks.both.words === 0 ? "new" : "due"),
  );
  const [set, setSet] = useState(openedOn);
  // Until the player steps DIRECTION, a DUE opening takes the way with
  // cards due when the remembered one has none.
  const [wayPicked, setWayPicked] = useState(false);
  const [chosenSize, setChosenSize] = useState<number | null>(null);
  const [row, setRow] = useState<BoardRow>("deck");

  const single =
    wayPicked || openedOn !== "due" || shelf === null
      ? remembered
      : openingWay(remembered, {
          toTarget: shelf.dueDecks.toTarget.words,
          toBase: shelf.dueDecks.toBase.words,
        });
  const direction: StudyDirection =
    both === "both" && storedType === "flashcards" ? "both" : single;
  const deckOf = (s: StudySet) =>
    boardDeck(s, shelf, linked, direction, difficulty);
  const deck = deckOf(set);
  const type = playedExercise(storedType, deck);
  const count = exerciseWords(type, deck);
  const size =
    count === null
      ? STUDY.size
      : sessionSize(
          chosenSize,
          count,
          linked?.set === "missed" && set === "missed",
          type,
        );
  const sets = boardSets(linked);
  const choice = { set, direction, type, size };

  const open = {
    deck: (s: StudySet) => hasWords(deckOf(s)),
    type: (e: StudyExercise) =>
      deck === null || exerciseOpen(e, exerciseWords(e, deck)),
    direction: (d: StudyDirection) => directionOpen(d, type),
    row: (r: BoardRow) => r !== "level" || set === "new",
  };

  const pickDirection = (d: StudyDirection) => {
    setWayPicked(true);

    if (d === "both") {
      // The way shown (perhaps the one cards are due in) is the last single
      // way, where a drill later puts DIRECTION back.
      studyDirection.set(single);
      studyType.set("flashcards");
      studyBoth.set("both");
    } else {
      studyDirection.set(d);
      studyBoth.set("one");
    }
  };

  const pickType = (e: StudyExercise) => {
    studyType.set(e);

    if (!directionOpen("both", e)) {
      studyBoth.set("one");
    }
  };

  const pickSet = (s: StudySet) => {
    setSet(s);
    setChosenSize(null);
  };

  const setSize = (n: number) => setChosenSize(n);

  const step = (r: BoardRow, delta: 1 | -1) => {
    switch (r) {
      case "deck":
        pickSet(stepValue(sets, set, delta, open.deck));
        break;
      case "level":
        setDifficulty(stepValue(DIFFICULTIES, difficulty, delta, () => true));
        break;
      case "direction":
        pickDirection(
          stepValue(STUDY_DIRECTIONS, direction, delta, open.direction),
        );
        break;
      case "size":
        if (count !== null) {
          setSize(
            Math.max(
              sizeMin(type, count),
              Math.min(size + delta, sizeMax(count)),
            ),
          );
        }

        break;
      case "type":
        pickType(stepValue(STUDY_EXERCISES, type, delta, open.type));
        break;
    }
  };

  /** Moves the cursor a row, past LEVEL while it's greyed, and keyboard focus with it when it is on the board. */
  const moveRow = (delta: 1 | -1) => {
    const next = stepValue(BOARD_ROWS, row, delta, open.row);
    const board = boardRef.current;

    // Committed at once: the next key, which may arrive before React renders
    // (two ↓ in one frame), reads the row it moved to, not the one before.
    flushSync(() => setRow(next));

    if (board?.contains(document.activeElement)) {
      // The row itself, not its ▸, so Enter still starts and ←/→ step it.
      board.querySelector<HTMLElement>(`[data-row="${next}"]`)?.focus();
    }
  };

  /** START, by its button or by Enter anywhere on the board: only while `keysOn` and the deck has words. */
  const start = () => {
    if (keysOn && hasWords(deck)) {
      onStart(choice);
    }
  };

  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (!keysOn || keyOwnedElsewhere(e)) {
      return;
    }

    const arrow = ARROWS[e.key];

    if (arrow) {
      e.preventDefault();

      if (arrow.axis === "row") {
        moveRow(arrow.delta);
      } else {
        step(row, arrow.delta);
      }
    } else if (
      e.key === "Enter" &&
      !(e.target instanceof Element && e.target.closest("button, a"))
    ) {
      e.preventDefault();
      start();
    }
  });

  useEffect(() => {
    const listen = (e: KeyboardEvent) => onKey(e);

    window.addEventListener("keydown", listen);

    return () => window.removeEventListener("keydown", listen);
  }, []);

  return {
    choice,
    deck,
    count,
    sets,
    row,
    difficulty,
    open,
    setRow,
    step,
    moveRow,
    setSize,
    start,
  };
}

/** The arrow keys: ↑/↓ move the cursor between rows, ←/→ step its value. */
const ARROWS: Partial<
  Record<string, { axis: "row" | "value"; delta: 1 | -1 }>
> = {
  ArrowUp: { axis: "row", delta: -1 },
  ArrowDown: { axis: "row", delta: 1 },
  ArrowLeft: { axis: "value", delta: -1 },
  ArrowRight: { axis: "value", delta: 1 },
};

/** Whether a deck has words to deal, or isn't known yet (the shelf didn't load), so START still deals. */
const hasWords = (deck: StudyDeck | null) => deck === null || deck.words > 0;
