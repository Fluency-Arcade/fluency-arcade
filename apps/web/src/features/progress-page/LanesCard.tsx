import {
  rightPlot,
  slowPlot,
  solidPlot,
  speedPlot,
  trendPlot,
} from "@fluency-arcade/core/features/progress-page/chartPlots";
import type {
  ProgressSeries,
  ProgressWindow,
} from "@fluency-arcade/core/features/progress-page/progressSeries";
import { getLocale, getTranslations } from "next-intl/server";

import { Bars } from "./Bars";
import { pointText } from "./figureText";
import { WeekSquares } from "./WeekSquares";

import c from "./charts.module.css";
import p from "./progress.module.css";

/** The lanes, top to bottom, each with the plot it draws. */
const LANES = [
  { kind: "solid", build: solidPlot },
  { kind: "right", build: rightPlot },
  { kind: "speed", build: speedPlot },
  { kind: "slow", build: slowPlot },
] as const;

/**
 * EACH DAY, WEEK or MONTH (round 73, option B): SOLID, RIGHT, SPEED and
 * SLOW as lanes of bars over one time axis, each named on the left with
 * its newest point's value on the right, the first and last dates under
 * them. In the first week the seven squares fill the same rows; while
 * loading (`series` null) each lane is a flat block.
 */
export async function LanesCard({
  window,
  series,
}: {
  window: ProgressWindow;
  series: ProgressSeries | null;
}) {
  const t = await getTranslations();
  const lang = await getLocale();
  const per = t(`progressPage.per.${window}`);
  const names = {
    solid: t("progressPage.names.solid"),
    right: t("progressPage.names.right"),
    speed: t("progressPage.speed.name"),
    slow: t("progressPage.names.slow"),
  };
  const newest = series?.points.at(-1);
  const values = newest ? pointText(t, newest) : null;
  const plots = series
    ? LANES.map(({ build }) => trendPlot(window, series, per, build, t, lang))
    : null;
  const dates = plots?.[0];

  return (
    <section aria-label={t(`progressPage.each.${window}`)} className={p.card}>
      <h2 className={p.name}>{t(`progressPage.each.${window}`)}</h2>
      <div className={p.lanes}>
        {LANES.map(({ kind }, i) => {
          const plot = plots?.[i];
          const lane = kind === "slow" ? p.laneSlow : p.lane;

          // The first week's rows stay, empty, under the squares.
          return plot === "firstWeek" ? (
            <div key={kind} className={lane} />
          ) : (
            <div key={kind} className={lane}>
              <span className={p.laneName}>{names[kind]}</span>
              {plot === undefined ? (
                <span className={`${p.block} ${p.laneBars}`} />
              ) : (
                <Bars
                  heights={plot.heights}
                  kind={kind}
                  aria={plot.aria}
                  className={p.laneBars}
                />
              )}
              <span className={p.laneValue}>{values?.[kind]}</span>
            </div>
          );
        })}
        {series?.firstWeek && (
          <WeekSquares series={series} className={p.laneWeek} />
        )}
        <span className={`${c.dates} ${p.laneDates}`} aria-hidden="true">
          <span>{dates && dates !== "firstWeek" && dates.xStart}</span>
          <span>{dates && dates !== "firstWeek" && dates.xEnd}</span>
        </span>
      </div>
    </section>
  );
}
