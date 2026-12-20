import type { BreakdownRow } from "@fluency-arcade/core/features/progress-page/breakdown";
import { points } from "@fluency-arcade/core/features/progress-page/chartPlots";
import { slowPips } from "@fluency-arcade/core/features/progress-page/ring";
import type { InterfaceLang } from "@fluency-arcade/core/i18n/interfaceLangs";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { getTranslationsIn } from "@/i18n/shellTranslations";
import type { Translator } from "@/i18n/translator";

import { Chip } from "./Chip";
import { percentText, secondsText } from "./figureText";
import { Ring } from "./Ring";
import { Spark } from "./Spark";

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

/** RIGHT's change this week, SOLID now with its change and SPEED with its too-slow pips and share; flat blocks while loading (`row` null). */
function Lines({
  name,
  row,
  t,
}: {
  name: string;
  row: BreakdownRow | null;
  t: Translator;
}) {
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
  locale,
}: {
  name: string;
  /** Null while loading. `locale` is the fallback's, the static shell's language. */
  row: BreakdownRow | null;
  locale?: InterfaceLang;
}) {
  const t = await getTranslationsIn(locale);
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
          <Lines name={name} row={row} t={t} />
        )}
      </span>
      <Spark row={row} />
    </>
  );
}
