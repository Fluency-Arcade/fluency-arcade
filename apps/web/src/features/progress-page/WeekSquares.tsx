import type { ProgressSeries } from "@fluency-arcade/core/features/progress-page/progressSeries";
import { firstWeekDay } from "@fluency-arcade/core/features/progress-page/ring";
import { getTranslations } from "next-intl/server";

import c from "./charts.module.css";

/** The first week's seven squares, filled up to the day it is now (counting from the first round), with DAY n OF 7: in a chart's place until it starts. */
export async function WeekSquares({
  series,
  className,
}: {
  series: ProgressSeries;
  className: string;
}) {
  const t = await getTranslations();
  const day = firstWeekDay(
    series.since,
    series.points.at(-1)?.end ?? series.since ?? new Date(0),
  );

  return (
    <span className={`${c.week} ${className}`}>
      <span className={c.squares} aria-hidden="true">
        {[1, 2, 3, 4, 5, 6, 7].map((d) => (
          <span key={d} className={d <= day ? c.squareOn : c.square} />
        ))}
      </span>
      <span className={c.day}>{t("progressPage.day", { n: day })}</span>
    </span>
  );
}
