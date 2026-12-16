"use client";

import { PRACTICE_MIN_MISSED } from "@fluency-arcade/core/config/game";
import {
  exerciseOpen,
  STUDY_EXERCISES,
  type StudyExercise,
} from "@fluency-arcade/core/features/study/studyExercises";
import type { StudySet } from "@fluency-arcade/core/features/study/studySets";
import { modeName } from "@fluency-arcade/core/game/modeName";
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
 * with the reason. `open` shows it at once (from the Wordbook).
 */
export function ExerciseList({
  id,
  set,
  words,
  played,
  open,
}: {
  id: string;
  set: StudySet;
  words: number | null;
  played: StudyExercise;
  open: boolean;
}) {
  const t = useTranslations();
  const list = useRef<HTMLDivElement>(null);

  // Arriving from the Wordbook: the popover has no attribute to start open.
  useEffect(() => {
    if (open) {
      list.current?.showPopover();
    }
  }, [open]);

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
        {STUDY_EXERCISES.map((exercise) => {
          const name = modeName(t, exercise).toUpperCase();
          const on = exerciseOpen(exercise, words);

          return (
            <label
              key={exercise}
              data-focus-field
              className={`${s.exercise} ${exercise === played ? s.exerciseOn : ""} ${on ? "" : s.exerciseOff}`}
            >
              <input
                type="radio"
                name={id}
                className={s.exerciseInput}
                checked={exercise === played}
                disabled={!on}
                aria-label={
                  on
                    ? undefined
                    : t("study.exerciseOffAria", {
                        exercise: name,
                        n: words ?? 0,
                        need: PRACTICE_MIN_MISSED,
                      })
                }
                onChange={() => deckExercise[set].set(exercise)}
                onClick={(e) => {
                  // A click or tap (detail > 0) picks and closes; an arrow key fires a click with none.
                  if (e.detail > 0) {
                    list.current?.hidePopover();
                  }
                }}
              />
              <ExerciseGlyph exercise={exercise} />
              <span className={s.exerciseName}>{name}</span>
              {!on && (
                <span className={s.exerciseHint}>
                  {t("study.exerciseNeeds", { n: PRACTICE_MIN_MISSED })}
                </span>
              )}
            </label>
          );
        })}
      </div>
    </div>
  );
}
