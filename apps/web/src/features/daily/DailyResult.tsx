import type { DuelState } from "@fluency-arcade/core/game/duel";
import { progressSquares } from "@fluency-arcade/core/game/progressSquares";
import { useTranslations } from "next-intl";

import type { DailyLoad } from "@/features/daily/useDailyStatus";

import { DailyStreak } from "./DailyStreak";
import { DailyTile } from "./DailyTile";

import styles from "./dailyDone.module.css";

/**
 * A daily challenge's result under DAILY DONE (round 69, option A with C's
 * motion; boards Dd69Final*): the scoreboard, a tile for each of the day's
 * items and the count, then the streak card.
 */
export function DailyResult({
  state,
  load,
}: {
  state: DuelState;
  /** Undefined while the streak loads; its `status` is null offline. */
  load: DailyLoad | undefined;
}) {
  const t = useTranslations();

  const squares = progressSquares(state);
  const right = squares.filter((s) => s === "right").length;

  return (
    <div className={styles.result}>
      <div
        className={styles.score}
        role="img"
        aria-label={t("daily.rightAria", { n: right, total: squares.length })}
      >
        <span className={styles.tiles}>
          {squares.map((square, i) => (
            <DailyTile key={i} right={square === "right"} />
          ))}
        </span>
        <span className={styles.count}>
          <b className={styles.countNumber}>
            {t("daily.count", { n: right, total: squares.length })}
          </b>
          <span className={styles.label}>
            {right === squares.length ? t("daily.perfect") : t("daily.right")}
          </span>
        </span>
      </div>
      <DailyStreak load={load} />
    </div>
  );
}
