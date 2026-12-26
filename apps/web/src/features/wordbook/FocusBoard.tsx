"use client";

import type { DueNow } from "@fluency-arcade/core/features/wordbook/dueToday";
import type { FocusToday } from "@fluency-arcade/core/features/wordbook/wordbook";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useId } from "react";

import { DuePractice } from "./DuePractice";
import { MixedUp } from "./MixedUp";
import { RightButSlow } from "./RightButSlow";
import { TripsYouUp } from "./TripsYouUp";
import { TroubleWords } from "./TroubleWords";
import { WeakestTopic } from "./WeakestTopic";

import b from "./boards.module.css";
import w from "./wordbook.module.css";

/**
 * FOCUS TODAY (round 56, option F, boards Wb56FDesk and Wb56FPhone): one
 * wide PRACTISE N DUE over the DUE items, then the trouble words and the
 * weakest topic (#1033), the way that trips the player up (#592), and
 * the words mixed up and slow (#1212), each left out when there is none. A new
 * account, with nothing answered: a line and LESSONS (#1325). On a desktop
 * PRACTISE and the trouble words are one column and the smaller parts a
 * second (round 77), each part keeping its side when another is missing.
 */
export function FocusBoard({
  today,
  due,
}: {
  /** Null for a new account. */
  today: FocusToday | null;
  /** The DUE items the search and filters match; null while they load. */
  due: DueNow | null;
}) {
  const t = useTranslations();
  const id = useId();
  // The smaller parts have a column of their own on a desktop, when there is one.
  const smaller =
    today != null &&
    Boolean(today.weakTopic || today.weakWay || today.mixedUp || today.slow);

  return (
    <section aria-labelledby={id} className={`${b.board} ${b.focus}`}>
      <div className={b.boardHead}>
        <h2 id={id} className={b.title}>
          {t("wordbook.focus.title")}
        </h2>
      </div>
      {today ? (
        <>
          <div className={b.focusMain}>
            <DuePractice due={due} answerMs={today.answerMs} />
            <TroubleWords trouble={today.trouble} />
          </div>
          {smaller && (
            <div className={b.focusSide}>
              {today.weakTopic && <WeakestTopic weak={today.weakTopic} />}
              {today.weakWay && <TripsYouUp weak={today.weakWay} />}
              {today.mixedUp && <MixedUp pair={today.mixedUp} />}
              {today.slow && <RightButSlow slow={today.slow} />}
            </div>
          )}
        </>
      ) : (
        <div className={b.focusMain}>
          <p className={b.text}>{t("wordbook.focus.nothingLessons")}</p>
          <Link href="/study/lessons" className={`${w.gold} ${b.action}`}>
            {t("lessons.title")}
          </Link>
        </div>
      )}
    </section>
  );
}
