import type { BreakdownRow } from "@fluency-arcade/core/features/progress-page/breakdown";
import { points } from "@fluency-arcade/core/features/progress-page/chartPlots";
import {
  barHeights,
  roundUp,
} from "@fluency-arcade/core/features/progress-page/chartScale";
import { slowPips } from "@fluency-arcade/core/features/progress-page/ring";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { Chip } from "./Chip";
import { percentText, secondsText } from "./figureText";
import { Ring } from "./Ring";

import b from "./breakdown.module.css";
import p from "./progress.module.css";

/** The card's ▼ (▲ once open, by its CSS), as round 73's boards draw it. */
const toggle = (
  <span className={b.toggle} aria-hidden="true">
    <svg viewBox="0 0 7 4" shapeRendering="crispEdges">
      <path
        fill="currentColor"
        d="M0 0h7v1h-1v1h-1v1h-1v1h-1v-1h-1v-1h-1v-1h-1z"
      />
    </svg>
  </span>
);

/** A change this week, read out in words; the dash in the row's first week. */
async function WeekChip({ n, first }: { n: number | null; first: boolean }) {
  const t = await getTranslations();

  if (first) {
    return <Chip n={null} unit={String} aria={null} />;
  }

  return (
    <Chip
      n={n}
      unit={(abs) => t("progressPage.count", { n: abs })}
      aria={
        n === null
          ? null
          : t("progressPage.breakdown.changeAria", {
              change: t("progressPage.breakdown.change", { n }),
            })
      }
    />
  );
}

/** A label and its figures on one line; a flat block for the figures while loading. */
function Line({ label, children }: { label: string; children?: ReactNode }) {
  return (
    <span className={b.line}>
      <span className={b.label}>{label}</span>
      <span className={b.figures}>
        {children ?? <span className={`${p.block} ${b.lineBlock}`} />}
      </span>
    </span>
  );
}

/** The row's small chart: SOLID items at each point of the window; a dashed line in its first week or never played. */
function Spark({ row }: { row: BreakdownRow | null }) {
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

/** RIGHT's change this week, SOLID now with its change and SPEED with its too-slow pips and share; flat blocks while loading (`row` null). */
async function Lines({
  name,
  row,
}: {
  name: string;
  row: BreakdownRow | null;
}) {
  const t = await getTranslations();
  const series = row?.series ?? null;
  const week = row?.week ?? null;
  const first = series?.firstWeek ?? false;
  const slow = points(series?.window.tooSlow ?? null);
  // In whole points, as the share right reads.
  const rightChange =
    week?.right == null || week.before === null
      ? null
      : Math.round(100 * week.right) - Math.round(100 * week.before);
  const words = row?.words ?? null;

  return (
    <span className={b.lines}>
      <Line label={t("progressPage.names.right")}>
        {series && <WeekChip n={rightChange} first={first} />}
      </Line>
      <Line label={t("progressPage.names.solid")}>
        {series && (
          <>
            <span
              className={b.value}
              aria-label={
                words === null
                  ? undefined
                  : t("progressPage.breakdown.topicSolidAria", {
                      solid: series.solid,
                      words,
                      share: Math.round((100 * series.solid) / words),
                      name: name.toLowerCase(),
                    })
              }
            >
              {words === null
                ? t("progressPage.count", { n: series.solid })
                : t("progressPage.breakdown.topicSolid", {
                    solid: series.solid,
                    words,
                  })}
            </span>
            <WeekChip n={week?.solidChange ?? null} first={first} />
          </>
        )}
      </Line>
      <Line label={t("progressPage.speed.name")}>
        {series && (
          <>
            <span className={b.value}>
              {secondsText(t, series.window.speedMs)}
            </span>
            <span className={b.pips} aria-hidden="true">
              {[1, 2, 3, 4, 5].map((k) => (
                <span
                  key={k}
                  className={k <= slowPips(slow ?? 0) ? b.pipOn : b.pip}
                />
              ))}
            </span>
            <span className={b.slow}>
              {percentText(t, series.window.tooSlow)}
            </span>
          </>
        )}
      </Line>
    </span>
  );
}

/**
 * One row's card (round 73, option B): its name and its ▼, a RIGHT
 * ring with the share in it beside RIGHT's change this week, SOLID now
 * (a topic row's out of its words) with its change this week and SPEED
 * with five too-slow pips and the share, then the small SOLID chart. While
 * loading (`row` null) the figures are flat blocks and the ring a track; a
 * row never played has an empty dashed ring and NOT PLAYED YET.
 */
export async function RowHead({
  name,
  row,
}: {
  name: string;
  /** Null while loading. */
  row: BreakdownRow | null;
}) {
  const t = await getTranslations();
  const series = row?.series ?? null;
  const right = points(series?.window.right ?? null);
  const unplayed = row !== null && series === null;

  return (
    <>
      <span className={b.nameLine}>
        <span className={b.name}>{name}</span>
        {!unplayed && toggle}
      </span>
      <span className={b.body}>
        <Ring
          size={72}
          thick={0.14}
          shares={[series?.window.right ?? null]}
          label={
            series &&
            (right === null
              ? t("progressPage.rings.none")
              : t("progressPage.breakdown.rightAria", { n: right }))
          }
          className={b.ring}
        >
          {(series || unplayed) && (
            <span className={b.ringFigure}>
              {percentText(t, series?.window.right ?? null)}
            </span>
          )}
        </Ring>
        {unplayed ? (
          <span className={b.notPlayed}>
            {t("progressPage.breakdown.notPlayed")}
          </span>
        ) : (
          <Lines name={name} row={row} />
        )}
      </span>
      <Spark row={row} />
    </>
  );
}
