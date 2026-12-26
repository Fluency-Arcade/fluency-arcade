import { useTranslations } from "next-intl";

import styles from "./game.module.css";

/**
 * An arcade game's 3 · 2 · 1 · GO! (round 77): one gold box, the same size
 * in every game, centred over the scene it is put in (its nearest positioned
 * box). The game keeps its own live region around it, so what a screen
 * reader hears, and when, stays the game's.
 */
export function ArcadeCountdown({ count }: { count: number }) {
  const t = useTranslations();

  return (
    <span className={styles.arcadeCount}>
      {/* Keyed so each number beats in. */}
      <span
        key={count}
        className={`${styles.countGo} ${count > 0 ? styles.arcadeNumber : styles.arcadeGo}`}
      >
        {count > 0 ? count : t("countdownGo")}
      </span>
    </span>
  );
}
