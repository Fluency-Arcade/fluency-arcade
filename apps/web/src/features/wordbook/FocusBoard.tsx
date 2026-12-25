"use client";

import type { DueNow } from "@fluency-arcade/core/features/wordbook/dueToday";
import type { FocusToday } from "@fluency-arcade/core/features/wordbook/wordbook";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useId } from "react";

import { DuePractice } from "./DuePractice";
import { MixedUp } from "./MixedUp";
import { OneLetterOff } from "./OneLetterOff";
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
 * the words mixed up and slow (#1212), and the words typed one letter
 * off (#1296), each left out when there is none. A new
 * account, with nothing answered: a line and PLAY.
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

  return (
    <section aria-labelledby={id} className={`${b.board} ${b.focus}`}>
      <div className={b.boardHead}>
        <h2 id={id} className={b.title}>
          {t("wordbook.focus.title")}
        </h2>
      </div>
      {today ? (
        <>
          <DuePractice due={due} answerMs={today.answerMs} />
          <TroubleWords trouble={today.trouble} />
          {today.weakTopic && <WeakestTopic weak={today.weakTopic} />}
          {today.weakWay && <TripsYouUp weak={today.weakWay} />}
          {today.mixedUp && <MixedUp pair={today.mixedUp} />}
          {today.slow && <RightButSlow slow={today.slow} />}
          {today.slips && <OneLetterOff slips={today.slips} />}
        </>
      ) : (
        <>
          <p className={b.text}>{t("wordbook.focus.nothing")}</p>
          <Link href="/arcade" className={`${w.gold} ${b.action}`}>
            {t("wordbook.play")}
          </Link>
        </>
      )}
    </section>
  );
}
