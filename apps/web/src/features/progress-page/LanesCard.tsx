import {
  rightPlot,
  slowPlot,
  solidPlot,
  speedPlot,
  trendPlot,
} from "@fluency-arcade/core/features/progress-page/chartPlots";
import { pointText } from "@fluency-arcade/core/features/progress-page/figureText";
import type {
  ProgressSeries,
  ProgressWindow,
} from "@fluency-arcade/core/features/progress-page/progressSeries";
import type { InterfaceLang } from "@fluency-arcade/core/i18n/interfaceLangs";
import { getLocale } from "next-intl/server";

import { getTranslationsIn } from "@/i18n/shellTranslations";

import { Bars } from "./Bars";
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
 * them. In the first week the seven squares fill the lanes' rows; while
 * loading (`series` null) each lane is a flat block.
 */
export async function LanesCard({
  window,
  series,
  locale,
}: {
  window: ProgressWindow;
  series: ProgressSeries | null;
  /** The static shell's language, in the page's fallback; none is the course's. */
  locale?: InterfaceLang;
}) {
  const t = await getTranslationsIn(locale);
  const lang = locale ?? (await getLocale());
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
        {series?.firstWeek ? (
          <WeekSquares series={series} className={p.laneWeek} />
        ) : (
          LANES.map(({ kind }, i) => {
            const plot = plots?.[i];

            return (
              <div key={kind} className={kind === "slow" ? p.laneSlow : p.lane}>
                <span className={p.laneName}>{names[kind]}</span>
                {plot === undefined || plot === "firstWeek" ? (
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
          })
        )}
        <span className={`${c.dates} ${p.laneDates}`} aria-hidden="true">
          <span>{dates && dates !== "firstWeek" && dates.xStart}</span>
          <span>{dates && dates !== "firstWeek" && dates.xEnd}</span>
        </span>
      </div>
    </section>
  );
}
