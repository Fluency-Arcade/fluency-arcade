import {
  type DailyStatus,
  timeLeftInDay,
  utcDay,
  weekStrip,
} from "@fluency-arcade/core/features/daily/daily";
import { useFormatter, useTranslations } from "next-intl";

import type { DailyLoad } from "@/features/daily/useDailyStatus";
import { useClock } from "@/lib/useClock";

import styles from "./dailyDone.module.css";

const DAY_MS = 24 * 60 * 60 * 1000;

/** The streak's pixel flame (Aseprite art, round 69): flickers, after growing in. */
function Flame() {
  return (
    <span className={styles.flameBox} aria-hidden="true">
      <span className={styles.flame} />
    </span>
  );
}

/** The seven-day strip, Monday first: the streak's days lit, today ringed, the rest of the week to come. */
function WeekStrip({ status }: { status: DailyStatus }) {
  const format = useFormatter();

  const strip = weekStrip(status.day, status.streak);
  const monday =
    Date.parse(`${status.day}T00:00:00Z`) - strip.indexOf("now") * DAY_MS;

  return (
    <span className={styles.week} aria-hidden="true">
      {strip.map((day, i) => (
        <span key={i} className={`${styles.weekDay} ${styles[day] ?? ""}`}>
          <i className={styles.weekSquare} />
          {format.dateTime(new Date(monday + i * DAY_MS), {
            weekday: "narrow",
            timeZone: "UTC",
          })}
        </span>
      ))}
    </span>
  );
}

/** The card for a streak that loaded: the flame grows in, then DAY n, then today's square lights. */
function StreakCard({ status }: { status: DailyStatus }) {
  const t = useTranslations();

  return (
    <div className={`${styles.card} ${styles.cardLive}`}>
      <Flame />
      <div className={styles.cardText}>
        <div className={styles.day}>{t("daily.day", { n: status.streak })}</div>
        <WeekStrip status={status} />
      </div>
    </div>
  );
}

/**
 * DAILY DONE's gold streak card (round 69, Dd69Final*) and NEXT DAILY IN
 * under it. The card has one size in every state, so nothing moves: empty
 * while the streak loads, then its motion; offline, dashed and grey with
 * DAY –; for a run that crossed midnight, the day-changed note, with the
 * countdown hidden and its space kept.
 */
export function DailyStreak({ load }: { load: DailyLoad | undefined }) {
  const t = useTranslations();
  // DAILY DONE only renders in the browser after a run, so the server's time is never read.
  const now = new Date(useClock(0));

  const status = load?.status;
  const dayChanged = status != null && !status.doneToday;
  // Counted to the end of the run's day; once it's over, the next daily is open and the line hides.
  const left = timeLeftInDay(status?.day ?? utcDay(now), now);
  const noCountdown = dayChanged || left === null;

  return (
    <div className={styles.streak}>
      {status === undefined ? (
        <div className={`${styles.card} ${styles.cardLive}`} />
      ) : status === null ? (
        <div className={`${styles.card} ${styles.cardOffline}`}>
          <Flame />
          <div className={styles.cardText}>
            <div className={styles.day}>{t("daily.dayNone")}</div>
            <div className={styles.offline}>{t("daily.offline")}</div>
          </div>
        </div>
      ) : dayChanged ? (
        <div className={`${styles.card} ${styles.cardChanged}`}>
          <Flame />
          <p className={styles.note}>{t("daily.dayChanged")}</p>
        </div>
      ) : (
        <StreakCard status={status} />
      )}
      <p
        className={`${styles.next} ${noCountdown ? styles.hidden : ""}`}
        aria-hidden={noCountdown || undefined}
      >
        {left && t("daily.nextIn", left)}
      </p>
    </div>
  );
}
