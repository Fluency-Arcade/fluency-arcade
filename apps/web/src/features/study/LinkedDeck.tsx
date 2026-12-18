"use client";

import type { StudyExercise } from "@fluency-arcade/core/features/study/studyExercises";
import { useTranslations } from "next-intl";

import { DeckIcon } from "./DeckIcons";
import { StudyButton } from "./StudyButton";
import type { LinkedSet } from "./studyDealing";

import s from "./study.module.css";

/**
 * The deck a link opened study mode on, all its words in one session, in
 * the shelf's third place: SCENE, a story mode scene's words (its STUDY
 * step), or MISSED, a game over's missed words (STUDY MISSED, #925). The
 * lit deck: the player came here to study it.
 */
export function LinkedDeck({
  linked,
  dealing,
  onStudy,
}: {
  linked: LinkedSet;
  dealing: boolean;
  onStudy: (exercise: StudyExercise) => void;
}) {
  const t = useTranslations();
  const { set, words, name } = linked;
  const id = `deck-${set}`;

  return (
    <section className={`${s.deck} ${s.deckOn}`} aria-labelledby={id}>
      <h2 id={id} className={s.deckName}>
        <DeckIcon set={set} lit />
        {t(`study.sets.${set}`)}
      </h2>
      <span className={s.count}>
        <span className={s.countNumber}>{words.words}</span>
        <span className={s.words}>
          {t(set === "scene" ? "study.sceneWords" : "study.missedWords", {
            n: words.words,
          })}
        </span>
      </span>
      <span className={s.small}>{name.toUpperCase()}</span>
      <StudyButton
        set={set}
        deck={words}
        primary
        off={false}
        dealing={dealing}
        onStudy={onStudy}
      />
    </section>
  );
}
