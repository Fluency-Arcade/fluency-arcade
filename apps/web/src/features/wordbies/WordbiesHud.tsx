"use client";

import { WORDBIES } from "@fluency-arcade/core/config/game";
import { type WordbiesState } from "@fluency-arcade/core/features/wordbies/wordbies";
import { inDanger } from "@fluency-arcade/core/features/wordbies/wordbiesDanger";
import { waveSize } from "@fluency-arcade/core/features/wordbies/wordbiesWaves";
import { padScore } from "@fluency-arcade/core/game/duel";
import { useTranslations } from "next-intl";

import { HeartRow } from "../../components/ui/PixelHeart";
import { ComboTag } from "../duel/Hud";

import styles from "../duel/game.module.css";
import w from "./wordbies.module.css";

/**
 * Top of the Wordbies board: your hearts (the next to break beating while a
 * Wordbie is close to Stik), the wave and an account's best over the score
 * with the combo beside it while it can still grow, then the wave bar.
 */
export function WordbiesHud({ state }: { state: WordbiesState }) {
  const t = useTranslations();

  const { hearts, hurtKey, wave, knocked, best, score } = state;
  const size = waveSize(wave);
  const combo = state.clockAt < state.comboUntil ? state.combo : 0;

  return (
    <>
      <div className={styles.hud}>
        <div className={styles.hudSide}>
          <span className={styles.hudLabel}>{t("you")}</span>
          <HeartRow
            count={hearts}
            max={WORDBIES.hearts}
            color="var(--player)"
            breakingIndex={hurtKey ? hearts : null}
            fxKey={hurtKey}
            pulseIndex={inDanger(state) ? hearts - 1 : null}
            label={t("heartsAria", {
              who: t("you"),
              n: hearts,
              max: WORDBIES.hearts,
            })}
          />
        </div>
        <div className={styles.scoreBox} aria-live="polite">
          <span className={`${styles.best} ${w.waveLine}`}>
            <span className={w.waveNum}>{t("wordbies.wave", { n: wave })}</span>
            {best != null && (
              <span>{t("best", { score: padScore(best) })}</span>
            )}
          </span>
          <span className={styles.scoreRow}>
            <ComboTag combo={combo} />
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
      <div
        className={styles.stageProgress}
        role="meter"
        aria-label={t("wordbies.waveBarAria", { n: knocked, max: size })}
        aria-valuemin={0}
        aria-valuemax={size}
        aria-valuenow={knocked}
      >
        {Array.from({ length: size }, (_, i) => (
          <span
            key={i}
            className={i < knocked ? styles.stageChunkOn : undefined}
          />
        ))}
      </div>
    </>
  );
}
