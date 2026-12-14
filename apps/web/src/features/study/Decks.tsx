"use client";

import { STUDY } from "@fluency-arcade/core/config/game";
import type { StudySet } from "@fluency-arcade/core/features/study/studySets";
import type { DueDeck as Due } from "@fluency-arcade/core/features/study/studyShelf";
import { practiceMinutes } from "@fluency-arcade/core/features/wordbook/dueToday";
import type { Difficulty } from "@fluency-arcade/core/game/types";
import { useTranslations } from "next-intl";

import { Button } from "../../components/ui/Button";
import { DifficultySwitch } from "../settings/SettingsSwitches";
import { useSoloSettings } from "../single-player/soloSettings";
import { DeckIcon, LockIcon, PlayIcon } from "./DeckIcons";

import tm from "../../components/title.module.css";
import s from "./study.module.css";

/**
 * DUE (board St58A*): the cards due now in the chosen direction, with
 * about how long the session takes at the account's average answer time
 * (`answerMs`, as the Wordbook's PRACTISE N DUE) and how many more come
 * due tomorrow, and STUDY with the session's size. With none
 * due its STUDY is off with the reason; a brand-new account has no cards
 * yet. `deck` is null when the shelf didn't load: STUDY still deals.
 */
export function DueDeck({
  deck,
  answerMs,
  dealing,
  onStudy,
}: {
  deck: Due | null;
  answerMs: number | null;
  dealing: boolean;
  onStudy: () => void;
}) {
  const t = useTranslations();
  const n = deck?.due.length ?? null;
  const has = n === null || n > 0;

  return (
    <section
      className={`${s.deck} ${has ? s.deckOn : s.deckDim}`}
      aria-labelledby="deck-due"
    >
      <h2 id="deck-due" className={s.deckName}>
        <DeckIcon set="due" lit={has} />
        {t("study.sets.due")}
      </h2>
      {deck && deck.cards === 0 ? (
        <span className={s.words}>{t("study.dueFresh")}</span>
      ) : (
        n !== null && (
          <span className={s.count}>
            <span className={`${s.countNumber} ${has ? "" : s.countNone}`}>
              {n}
            </span>
            <span className={s.words}>
              {has ? t("study.dueNow", { n }) : t("study.dueNone")}
            </span>
          </span>
        )
      )}
      {deck && n !== null && n > 0 && answerMs !== null ? (
        <span className={s.small}>
          {t("study.dueMeta", {
            min: practiceMinutes(Math.min(n, STUDY.dueSession), answerMs),
            tomorrow: deck.tomorrow,
          })}
        </span>
      ) : (
        deck &&
        deck.tomorrow > 0 && (
          <span className={s.small}>
            {t("study.tomorrow", { n: deck.tomorrow })}
          </span>
        )
      )}
      <Button
        variant="primary"
        className={s.deckButton}
        disabled={!has || dealing}
        aria-label={
          !deck || has
            ? undefined
            : deck.cards === 0
              ? t("study.dueFreshAria")
              : t("study.dueNoneAria", { n: deck.tomorrow })
        }
        onClick={onStudy}
      >
        {has && <PlayIcon />}
        {n !== null && n > 0
          ? t("study.studyCount", { n: Math.min(n, STUDY.dueSession) })
          : t("study.study")}
      </Button>
    </section>
  );
}

/**
 * NEW WORDS: the pack's words at the chosen difficulty the account never
 * answered, the Single player area's difficulty switch, and STUDY. It is
 * the lit deck when nothing is due (`first`). `counts` is null when the
 * shelf didn't load.
 */
export function NewDeck({
  counts,
  first,
  dealing,
  onStudy,
}: {
  counts: Record<Difficulty, number> | null;
  first: boolean;
  dealing: boolean;
  onStudy: () => void;
}) {
  const t = useTranslations();
  const { difficulty, setDifficulty } = useSoloSettings();
  const n = counts ? counts[difficulty] : null;
  const none = n === 0;

  return (
    <section
      className={`${s.deck} ${first ? s.deckOn : ""}`}
      aria-labelledby="deck-new"
    >
      <h2 id="deck-new" className={s.deckName}>
        <DeckIcon set="new" lit />
        {t("study.sets.new")}
      </h2>
      {n !== null && (
        <span className={s.count}>
          <span className={`${s.countNumber} ${none ? s.countNone : ""}`}>
            {n}
          </span>
          <span className={s.words}>
            {none ? t("study.newNone") : t("study.newCount", { n })}
          </span>
        </span>
      )}
      <span className={`${tm.settings} ${s.difficulty}`}>
        <DifficultySwitch value={difficulty} onChange={setDifficulty} />
      </span>
      <span className={s.small}>
        {t("study.perSession", { n: STUDY.newSession })}
      </span>
      <Button
        variant={first ? "primary" : "outlined"}
        className={s.deckButton}
        disabled={none || dealing}
        aria-label={none ? t("study.newNoneAria") : undefined}
        onClick={onStudy}
      >
        {!none && <PlayIcon />}
        {n !== null && n > 0
          ? t("study.studyCount", { n: Math.min(n, STUDY.newSession) })
          : t("study.study")}
      </Button>
    </section>
  );
}

/** A guest's deck: what it holds, locked, and SIGN IN TO STUDY. */
export function LockedDeck({ set }: { set: StudySet }) {
  const t = useTranslations();
  const id = `deck-${set}`;

  return (
    <section className={`${s.deck} ${s.deckLocked}`} aria-labelledby={id}>
      <h2 id={id} className={s.deckName}>
        <DeckIcon set={set} lit={false} />
        {t(`study.sets.${set}`)}
        <LockIcon />
      </h2>
      <span className={s.words}>
        {t(
          set === "due"
            ? "study.guestDue"
            : set === "new"
              ? "study.guestNew"
              : "study.guestScene",
        )}
      </span>
      <span className={`${s.small} ${s.deckButton}`}>
        {t("study.signInToStudy")}
      </span>
    </section>
  );
}
