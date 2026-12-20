"use client";

import {
  type DeckWords,
  exerciseWords,
  playedExercise,
  type StudyExercise,
} from "@fluency-arcade/core/features/study/studyExercises";
import type { StudySet } from "@fluency-arcade/core/features/study/studySets";
import { modeName } from "@fluency-arcade/core/game/modeName";
import { useTranslations } from "next-intl";
import { useId } from "react";

import { Button } from "../../components/ui/Button";
import { deckExercise } from "./deckExercise";
import { CaretIcon, ExerciseGlyph } from "./DeckIcons";
import { ExerciseList } from "./ExerciseList";

import s from "./study.module.css";

const ANCHORS: Record<StudySet, string | undefined> = {
  due: s.anchorDue,
  new: s.anchorNew,
  trouble: s.anchorTrouble,
  learning: s.anchorLearning,
  justMet: s.anchorJustMet,
  solid: s.anchorSolid,
  scene: s.anchorScene,
  // MISSED takes SCENE's place on the shelf; the two are never shown together.
  missed: s.anchorScene,
};

/**
 * A deck's STUDY with its exercise list beside it (board Ex67CShelfDesk):
 * the exercise it plays, its glyph and STUDY N, and the ▾ that opens the
 * list. It plays the deck's remembered exercise, or Flashcards while that
 * drill has too few words (`deck`, the session's size as each exercise;
 * null when the shelf didn't load), and STUDY N counts the words that
 * exercise deals. An `off` deck has nothing to study: both parts are
 * disabled, and `offLabel` says why.
 */
export function StudyButton({
  set,
  deck,
  primary,
  off,
  offLabel,
  dealing,
  listOpen = false,
  onStudy,
}: {
  set: StudySet;
  deck: DeckWords | null;
  primary: boolean;
  off: boolean;
  offLabel?: string;
  dealing: boolean;
  /** Arrived from the Wordbook's PRACTISE N DUE: the list opens at once. */
  listOpen?: boolean;
  onStudy: (exercise: StudyExercise) => void;
}) {
  const t = useTranslations();
  const listId = useId();
  const played = playedExercise(deckExercise[set].useValue(), deck);
  const words = exerciseWords(played, deck);
  const study =
    words !== null && words > 0
      ? t("study.studyCount", { n: words })
      : t("study.study");
  const variant = primary ? "primary" : "outlined";

  return (
    <div className={`${s.split} ${ANCHORS[set] ?? ""}`}>
      <Button
        variant={variant}
        className={`${s.deckButton} ${s.splitMain}`}
        disabled={off || dealing}
        aria-label={
          off && offLabel
            ? offLabel
            : t("study.studyAria", {
                study,
                exercise: modeName(t, played).toUpperCase(),
              })
        }
        onClick={() => onStudy(played)}
      >
        {!off && <ExerciseGlyph exercise={played} />}
        {study}
      </Button>
      <Button
        variant={variant}
        className={s.splitMore}
        disabled={off || dealing}
        popoverTarget={listId}
        aria-label={t("study.chooseExercise")}
      >
        <CaretIcon />
      </Button>
      {!off && (
        <ExerciseList
          id={listId}
          set={set}
          deck={deck}
          played={played}
          open={listOpen}
        />
      )}
    </div>
  );
}
