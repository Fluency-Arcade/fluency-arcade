import type { BreakdownRow } from "@fluency-arcade/core/features/progress-page/breakdown";
import {
  barHeights,
  roundUp,
} from "@fluency-arcade/core/features/progress-page/chartScale";

import b from "./breakdown.module.css";
import p from "./progress.module.css";

/** The row's small chart: SOLID items at each point of the window; a dashed line in its first week or never played. */
export function Spark({ row }: { row: BreakdownRow | null }) {
  if (!row) {
    return <span className={`${b.sparkBlock} ${p.block}`} />;
  }

  if (!row.series || row.series.firstWeek) {
    return <span className={b.sparkNone} />;
  }

  const values = row.series.points.map((pt) => pt.solid);
  const heights = barHeights(values, 0, roundUp(values, 1));
  const last = heights.length - 1;

  return (
    <span className={b.spark} aria-hidden="true">
      {heights.map((h, i) => (
        // Fixed while shown: one bar per point, oldest first.
        <span
          key={i}
          className={i === last ? b.sparkNow : b.sparkBar}
          style={{ height: `${String(100 * h)}%` }}
        />
      ))}
    </span>
  );
}
