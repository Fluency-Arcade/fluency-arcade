import {
  clockText,
  raceScore,
  type RaceState,
} from "@fluency-arcade/core/game/minigames/typing-race/race";
import { useTranslations } from "next-intl";

import r from "./race.module.css";

/**
 * The run's HUD (board Av61A): time survived (#923), WPM so far and
 * accuracy, then the account's best.
 */
export function RaceHud({
  state,
  now,
  secondsSurvived,
}: {
  state: RaceState;
  /** The clock's last tick, for the WPM over the run so far. */
  now: number;
  secondsSurvived: number;
}) {
  const t = useTranslations();

  const { wpm, accuracy } = raceScore(state, now);

  return (
    <div className={r.hud}>
      <div className={r.stats}>
        <span
          role="timer"
          className={r.stat}
          aria-label={t("race.timeSurvivedAria", { n: secondsSurvived })}
        >
          <RaceClock seconds={secondsSurvived} />
        </span>
        <span
          role="img"
          className={r.stat}
          aria-label={t("race.wpmAria", { n: wpm })}
        >
          <span className={`${r.value} ${r.wpm}`}>{wpm}</span>
          <span className={r.unit}>{t("race.wpm")}</span>
        </span>
        <span
          role="img"
          className={`${r.value} ${r.accuracy}`}
          aria-label={t("race.accuracyAria", { n: accuracy })}
        >
          {t("race.accuracy", { n: accuracy })}
        </span>
      </div>
      {state.best != null && (
        <span className={r.best}>{t("race.best", { n: state.best })}</span>
      )}
    </div>
  );
}

/** The time survived as the HUD draws it, its pixel clock first; HOW TO PLAY shows it too. */
export function RaceClock({ seconds }: { seconds: number }) {
  return (
    <>
      <ClockIcon />
      <span className={r.value}>{clockText(seconds)}</span>
    </>
  );
}

/** A pixel clock beside the time survived. */
function ClockIcon() {
  return (
    <svg
      viewBox="0 0 9 9"
      className={r.clock}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path
        fill="currentColor"
        d="M3 0h3v1h-3zM1 1h2v1h-2zM6 1h2v1h-2zM0 2h1v5h-1zM8 2h1v5h-1zM1 7h2v1h-2zM6 7h2v1h-2zM3 8h3v1h-3zM4 2h1v3h-1zM5 4h2v1h-2z"
      />
    </svg>
  );
}
