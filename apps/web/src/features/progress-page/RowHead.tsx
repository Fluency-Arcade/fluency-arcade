import type { BreakdownRow } from "@fluency-arcade/core/features/progress-page/breakdown";
import {
  points,
  seconds,
} from "@fluency-arcade/core/features/progress-page/chartPlots";
import {
  barHeights,
  roundUp,
} from "@fluency-arcade/core/features/progress-page/chartScale";
import { getTranslations } from "next-intl/server";

import { chevron } from "../wordbook/WordbookIcons";

import b from "./breakdown.module.css";
import p from "./progress.module.css";

/** A change this week, green up and red down; the dash when there is none yet. */
async function WeekChange({ n }: { n: number | null }) {
  const t = await getTranslations();

  if (n === null) {
    return (
      <span className={b.noChange}>{t("progressPage.breakdown.noChange")}</span>
    );
  }

  const text = t("progressPage.breakdown.change", { n });

  return (
    <span
      className={n > 0 ? p.change : n < 0 ? p.changeDown : b.noChange}
      aria-label={t("progressPage.breakdown.changeAria", { change: text })}
    >
      {text}
    </span>
  );
}

/** SOLID now with this week's change; on a topic row (`words` not null), out of all its words, with the share in whole percent. */
async function SolidCell({
  name,
  solid,
  words,
  change,
}: {
  name: string;
  solid: number;
  words: number | null;
  change: number | null;
}) {
  const t = await getTranslations();
  // An offered topic has at least TOPIC_MIN_WORDS words, so never 0.
  const values =
    words === null
      ? null
      : { solid, words, share: Math.round((100 * solid) / words) };

  return (
    <span className={b.solid}>
      <span className={b.cellLabel}>
        {t("progressPage.breakdown.solidHead")}
      </span>
      <span className={b.figure}>
        {values === null ? (
          <span className={b.value}>
            {t("progressPage.count", { n: solid })}
          </span>
        ) : (
          <span
            className={b.value}
            aria-label={t("progressPage.breakdown.topicSolidAria", {
              ...values,
              name: name.toLowerCase(),
            })}
          >
            {t("progressPage.breakdown.topicSolid", values)}
          </span>
        )}
        <WeekChange n={change} />
      </span>
    </span>
  );
}

/**
 * A figure cell while loading: the loaded cell's own label and figure line,
 * the value a flat block in the value's type and the change (or share too
 * slow) beside it unseen, so the row is as tall as the loaded one at every
 * width.
 */
async function CellSkeleton({ cell }: { cell: "solid" | "right" | "speed" }) {
  const t = await getTranslations();
  const label = {
    solid: t("progressPage.breakdown.solidHead"),
    right: t("progressPage.breakdown.rightLabel"),
    speed: t("progressPage.speed.name"),
  }[cell];
  const speed = cell === "speed";

  return (
    <span className={b[cell]}>
      <span className={b.cellLabel}>{label}</span>
      <span className={b.figure}>
        <span
          className={`${b.value} ${p.block} ${speed ? b.speedBlock : b.cellBlock}`}
        >
          &nbsp;
        </span>
        <span className={`${speed ? b.slow : b.noChange} ${b.unseen}`}>
          {speed
            ? t("progressPage.breakdown.slow", { n: 0 })
            : t("progressPage.breakdown.noChange")}
        </span>
      </span>
    </span>
  );
}

/** The row's small chart: SOLID items at each point of the window, dashed in its first week. */
function Spark({ row }: { row: BreakdownRow | null }) {
  if (!row?.series) {
    return <span className={row ? b.sparkNone : `${b.spark} ${p.block}`} />;
  }

  if (row.series.firstWeek) {
    return <span className={b.sparkFirstWeek} />;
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

/**
 * One row's line (board Pg53DTable): its name, SOLID now with this week's
 * change, RIGHT over the window with this week's change, SPEED with the
 * share too slow, and its small chart. While loading (`row` null) the
 * numbers and chart are flat blocks; a row never played reads NOT PLAYED YET.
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
  const week = row?.week ?? null;
  const right = points(series?.window.right ?? null);
  const speed = seconds(series?.window.speedMs ?? null);
  const slow = points(series?.window.tooSlow ?? null);
  const none = t("progressPage.none");
  // In whole points, as the share right reads.
  const rightChange =
    week?.right == null || week.before === null
      ? null
      : Math.round(100 * week.right) - Math.round(100 * week.before);

  return (
    <>
      <span className={row && !series ? b.nameUnplayed : b.name}>{name}</span>
      {!row && (
        <>
          <CellSkeleton cell="solid" />
          <CellSkeleton cell="right" />
          <CellSkeleton cell="speed" />
        </>
      )}
      {row && !series && (
        <span className={b.notPlayed}>
          {t("progressPage.breakdown.notPlayed")}
        </span>
      )}
      {series && (
        <>
          <SolidCell
            name={name}
            solid={series.solid}
            words={row?.words ?? null}
            change={week?.solidChange ?? null}
          />
          <span className={b.right}>
            <span className={b.cellLabel}>
              {t("progressPage.breakdown.rightLabel")}
            </span>
            <span className={b.figure}>
              <span className={b.value}>
                {right === null
                  ? none
                  : t("progressPage.percent", { n: right })}
              </span>
              <WeekChange n={rightChange} />
            </span>
          </span>
          <span className={b.speed}>
            <span className={b.cellLabel}>{t("progressPage.speed.name")}</span>
            <span className={b.figure}>
              <span className={b.value}>
                {speed === null
                  ? none
                  : t("progressPage.seconds", { n: speed })}
              </span>
              <span className={b.slow}>
                {slow === null
                  ? none
                  : t("progressPage.breakdown.slow", { n: slow })}
              </span>
            </span>
          </span>
        </>
      )}
      <Spark row={row} />
      {/* The loaded row's chevron, so the name line is as tall. */}
      {!row && chevron}
    </>
  );
}
