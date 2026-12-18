"use client";

import { PRACTICE_MIN_MISSED } from "@fluency-arcade/core/config/game";
import {
  type DeckWords,
  exerciseOpen,
  exerciseWords,
  isSentenceDrill,
  shownExercises,
  type StudyExercise,
} from "@fluency-arcade/core/features/study/studyExercises";
import type { StudySet } from "@fluency-arcade/core/features/study/studySets";
import { modeName } from "@fluency-arcade/core/game/modeName";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";

import { deckExercise } from "./deckExercise";
import { ExerciseGlyph } from "./DeckIcons";

import u from "../../components/ui/ui.module.css";
import s from "./study.module.css";

/**
 * A deck's exercise list (board Ex67CMenuDesk): the platform's popover,
 * opened by the ▾ beside STUDY, over the deck above it, holding a radio
 * group of the study exercises. The popover and the radios give opening,
 * light dismiss, Escape and arrow keys. Picking one sets the deck's
 * exercise; a click also closes the list (arrow keys move through it, and
 * Escape closes it). A drill the deck has too few words for is disabled
 * with the reason; a sentence drill the pack has no content for is left
 * out. `open` shows it at once (from the Wordbook).
 */
export function ExerciseList({
  id,
  set,
  deck,
  played,
  open,
}: {
  id: string;
  set: StudySet;
  deck: DeckWords | null;
  played: StudyExercise;
  open: boolean;
}) {
  const t = useTranslations();
  const router = useRouter();
  const list = useRef<HTMLDivElement>(null);

  // Arriving from the Wordbook: the popover has no attribute to start open.
  // `deck` then leaves the address, so the shelf shown again after a
  // flashcard session doesn't open the list a second time.
  useEffect(() => {
    if (open) {
      list.current?.showPopover();
      router.replace("/study", { scroll: false });
    }
  }, [open, router]);

  return (
    <div
      ref={list}
      id={id}
      popover="auto"
      className={`${u.panel} ${s.exercises}`}
      onToggle={(e) => {
        // Focus goes to the chosen exercise, so arrow keys work at once.
        if (e.newState === "open") {
          e.currentTarget
            .querySelector<HTMLInputElement>("input:checked")
            ?.focus();
        }
      }}
    >
      <div role="radiogroup" aria-label={t("study.chooseExercise")}>
        {shownExercises(deck).map((exercise) => (
          <ExerciseRow
            key={exercise}
            exercise={exercise}
            group={id}
            words={exerciseWords(exercise, deck)}
            checked={exercise === played}
            onPick={() => deckExercise[set].set(exercise)}
            onClose={() => list.current?.hidePopover()}
          />
        ))}
      </div>
    </div>
  );
}

/** One exercise in the list: a radio over its whole row, with the reason it is off. */
function ExerciseRow({
  exercise,
  group,
  words,
  checked,
  onPick,
  onClose,
}: {
  exercise: StudyExercise;
  group: string;
  words: number | null;
  checked: boolean;
  onPick: () => void;
  onClose: () => void;
}) {
  const t = useTranslations();
  const name = modeName(t, exercise).toUpperCase();
  const on = exerciseOpen(exercise, words);

  return (
    <label
      data-focus-field
      className={`${s.exercise} ${checked ? s.exerciseOn : ""} ${on ? "" : s.exerciseOff}`}
    >
      <input
        type="radio"
        name={group}
        className={s.exerciseInput}
        checked={checked}
        disabled={!on}
        aria-label={
          on
            ? undefined
            : t(
                isSentenceDrill(exercise)
                  ? "study.exerciseOffSentencesAria"
                  : "study.exerciseOffAria",
                {
                  exercise: name,
                  n: words ?? 0,
                  need: PRACTICE_MIN_MISSED,
                },
              )
        }
        onChange={onPick}
        onClick={(e) => {
          // A click or tap (detail > 0) picks and closes; an arrow key fires a click with none.
          if (e.detail > 0) {
            onClose();
          }
        }}
      />
      <ExerciseGlyph exercise={exercise} />
      <span className={s.exerciseName}>{name}</span>
    </label>
  );
}
