import { type WordbiesState } from "@fluency-arcade/core/features/wordbies/wordbies";
import { waveSize } from "@fluency-arcade/core/features/wordbies/wordbiesWaves";
import { useTranslations } from "next-intl";

import styles from "../duel/game.module.css";
import w from "./wordbies.module.css";

/** Over the scene: 3 · 2 · 1 · GO! (START is the ready layer, over the board), and the WAVE band as each wave after the first sets off (`Wd53ADeskWave`). */
export function WordbiesOverlay({ state }: { state: WordbiesState }) {
  const t = useTranslations();

  const { phase, count, bandUntil, wave } = state;

  if (phase === "idle") {
    return null;
  }

  return (
    <div className={w.overlay} role="status" aria-live="assertive">
      {phase === "countdown" && (
        <span
          key={count}
          className={
            count > 0 ? `${styles.countNumber} ${w.countLight}` : styles.countGo
          }
        >
          {count > 0 ? count : t("countdownGo")}
        </span>
      )}
      {bandUntil !== null && (
        <span className={w.band}>
          <span className={w.bandTitle}>{t("wordbies.wave", { n: wave })}</span>
          <span className={w.bandLine}>
            {t("wordbies.waveLine", { n: waveSize(wave) })}
          </span>
        </span>
      )}
    </div>
  );
}
