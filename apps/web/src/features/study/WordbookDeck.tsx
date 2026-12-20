"use client";

import { STUDY } from "@fluency-arcade/core/config/game";
import {
  type DeckWords,
  deckWords,
  type StudyExercise,
} from "@fluency-arcade/core/features/study/studyExercises";
import { useTranslations } from "next-intl";

import { DeckIcon } from "./DeckIcons";
import { StudyButton } from "./StudyButton";

import s from "./study.module.css";

/** Each Wordbook deck's count, its empty line and its STUDY's reason when off. */
const TEXT = {
  trouble: {
    count: "study.troubleCount",
    none: "study.troubleNone",
    noneAria: "study.troubleNoneAria",
  },
  learning: {
    count: "study.learningCount",
    none: "study.learningNone",
    noneAria: "study.learningNoneAria",
  },
  justMet: {
    count: "study.justMetCount",
    none: "study.justMetNone",
    noneAria: "study.justMetNoneAria",
  },
  solid: {
    count: "study.solidCount",
    none: "study.solidNone",
    noneAria: "study.solidNoneAria",
  },
} as const;

/**
 * A deck from the Wordbook: TROUBLE WORDS, every trouble word, LEARNING
 * (#778), JUST MET or SOLID (#1040), every item with that label (JUST MET
 * is the NEW label's), with its count, `STUDY.dueSession`
 * a session and STUDY. With none it is dimmed and STUDY is off with the
 * reason. `deck` is every word it holds, uncut; null when the shelf didn't
 * load: STUDY still deals.
 */
export function WordbookDeck({
  set,
  deck,
  dealing,
  onStudy,
}: {
  set: keyof typeof TEXT;
  deck: DeckWords | null;
  dealing: boolean;
  onStudy: (exercise: StudyExercise) => void;
}) {
  const t = useTranslations();
  const text = TEXT[set];
  const n = deck?.words ?? null;
  const has = n !== 0;
  const id = `deck-${set}`;

  return (
    <section
      className={`${s.deck} ${has ? "" : s.deckDim}`}
      aria-labelledby={id}
    >
      <h2 id={id} className={s.deckName}>
        <DeckIcon set={set} lit={has} />
        {t(`study.sets.${set}`)}
      </h2>
      {n !== null && (
        <span className={s.count}>
          <span className={`${s.countNumber} ${has ? "" : s.countNone}`}>
            {n}
          </span>
          <span className={s.words}>
            {has ? t(text.count, { n }) : t(text.none)}
          </span>
        </span>
      )}
      <span className={s.small}>
        {t("study.perSession", { n: STUDY.dueSession })}
      </span>
      <StudyButton
        set={set}
        deck={deck && deckWords(deck.words, deck.sentences, STUDY.dueSession)}
        primary={false}
        off={!has}
        offLabel={t(text.noneAria)}
        dealing={dealing}
        onStudy={onStudy}
      />
    </section>
  );
}
