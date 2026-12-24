"use client";

import { LETTER_SOUP } from "@fluency-arcade/core/config/letterSoup";
import type { SoupState } from "@fluency-arcade/core/features/letter-soup/soupRun";
import { padScore } from "@fluency-arcade/core/game/duel";
import { useTranslations } from "next-intl";

import { HeartRow } from "../../components/ui/PixelHeart";

import styles from "../duel/game.module.css";
import s from "./letterSoup.module.css";

/**
 * Top of the Letter soup board: your hearts, then the bowl (with TODAY
 * during TODAY'S BOWL) and an account's best over the score.
 */
export function SoupHud({
  state,
  todays,
  streak,
}: {
  state: Pick<SoupState, "hearts" | "hurtKey" | "bowl" | "best" | "score">;
  /** The run is TODAY'S BOWL, or the ready screen's next one will be. */
  todays: boolean;
  /** The bowl streak: DAY n here stands in for the stall's sign on a screen too short for the stall. */
  streak: number;
}) {
  const t = useTranslations();

  const { hearts, hurtKey, bowl, best, score } = state;

  return (
    <div className={`${styles.hud} ${s.hud}`}>
      <div className={styles.hudSide}>
        <span className={styles.hudLabel}>{t("you")}</span>
        <HeartRow
          count={hearts}
          max={LETTER_SOUP.hearts}
          color="var(--player)"
          breakingIndex={hurtKey ? hearts : null}
          fxKey={hurtKey}
          label={t("heartsAria", {
            who: t("you"),
            n: hearts,
            max: LETTER_SOUP.hearts,
          })}
        />
      </div>
      <div className={styles.scoreBox} aria-live="polite">
        <span className={`${styles.best} ${s.bowlLine}`}>
          <span className={s.bowlNum}>{t("letterSoup.bowl", { n: bowl })}</span>
          {todays && (
            <span className={s.todayTag}>{t("letterSoup.today")}</span>
          )}
          {!todays && streak > 0 && (
            <span className={s.dayTag}>
              {t("letterSoup.day", { n: streak })}
            </span>
          )}
          {best != null && <span>{t("best", { score: padScore(best) })}</span>}
        </span>
        <span className={styles.scoreRow}>
          <span
            className={styles.score}
            role="img"
            aria-label={`${t("score")} ${score}`}
          >
            {padScore(score)}
          </span>
        </span>
      </div>
    </div>
  );
}
