import { dailyItemNumber } from "@fluency-arcade/core/features/daily/daily";
import type { DuelState } from "@fluency-arcade/core/game/duel";
import { useTranslations } from "next-intl";

import type { StikReaction } from "@/features/coach/stik";

import { ChevronIcon } from "../../components/icons/ChevronIcon";
import { Button } from "../../components/ui/Button";
import { Stik } from "../coach/Stik.tsx";
import { SoundButton } from "../sound/SoundButton";

import styles from "./game.module.css";

/** The bar above a solo duel's board: BACK, a daily quiz's item count ("3 / 5", board Dl60A*), Stik's slot and the sound button. The name is on the board's `NamePlate`. */
export function DuelModeBar({
  state,
  stik,
  onMenu,
}: {
  /** A daily challenge's (`dailyTotal`) Stik stays on the ledge at game over, idle: DAILY DONE has no coach row (round 45, DdADoneDesk). */
  state: Pick<DuelState, "phase" | "fxKey" | "dailyTotal" | "rounds">;
  /** Stik's reaction (`stikReaction`); a Typing race run has no outcomes, so Stik idles. */
  stik: StikReaction;
  onMenu: () => void;
}) {
  const t = useTranslations();

  const over = state.phase === "gameOver";
  const stikStays = state.dailyTotal != null;
  const count = state.dailyTotal != null &&
    !over && { n: dailyItemNumber(state), total: state.dailyTotal };

  return (
    <div className={styles.modeBar}>
      <Button
        className={styles.modeButton}
        aria-label={t("menuAria")}
        onClick={onMenu}
      >
        <ChevronIcon className={styles.backChevron} />
        {t("nav.back")}
      </Button>
      {count && (
        <span
          className={styles.modeCount}
          aria-label={t("daily.itemAria", count)}
        >
          {t("daily.itemCount", count)}
        </span>
      )}
      {/* Stik stands on the board's top edge, in a slot that keeps its room
          in the bar; at game over Stik leaves it for the coach row. */}
      <span className={styles.stikSlot}>
        {(!over || stikStays) && (
          <Stik
            key={state.fxKey}
            pose={stik.pose}
            reactMs={stik.reactMs}
            className={styles.ledgeStik}
          />
        )}
      </span>
      <SoundButton className={styles.modeSound} />
    </div>
  );
}
