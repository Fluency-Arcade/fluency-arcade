import type { BreakdownRow } from "@fluency-arcade/core/features/progress-page/breakdown";
import { points } from "@fluency-arcade/core/features/progress-page/chartPlots";
import { slowPips } from "@fluency-arcade/core/features/progress-page/ring";
import type { Label } from "@fluency-arcade/core/features/wordbook/itemLabel";
import type { InterfaceLang } from "@fluency-arcade/core/i18n/interfaceLangs";
import type { ReactNode } from "react";

import { getTranslationsIn } from "@/i18n/shellTranslations";

import { LabelMeter } from "../wordbook/GroupHead";
import { Chip } from "./Chip";
import { percentText, secondsText } from "./figureText";

import b from "./breakdown.module.css";
import c from "./charts.module.css";
import p from "./progress.module.css";

/** A change this week, read out in words; the dash in the row's first week. */
async function WeekChip({
  n,
  first,
  locale,
}: {
  n: number | null;
  first: boolean;
  locale: InterfaceLang | undefined;
}) {
  const t = await getTranslationsIn(locale);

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

/** A grammar row's SOLID: its label with the label's meter, then the one it had a week ago when different (`WAS NEW`), else the dash. */
async function PointLabel({
  spoken,
  label,
  locale,
}: {
  spoken: string;
  label: NonNullable<BreakdownRow["label"]>;
  locale: InterfaceLang | undefined;
}) {
  const t = await getTranslationsIn(locale);
  const name = (l: Label) => t(`wordbook.labels.${l}`);

  return (
    <>
      <span
        className={b.value}
        aria-label={t("progressPage.breakdown.grammarLabelAria", {
          name: spoken,
          label: name(label.now).toLowerCase(),
          was: label.was ? name(label.was).toLowerCase() : "none",
        })}
      >
        <span className={b.labelValue} aria-hidden="true">
          <LabelMeter label={label.now} />
          {name(label.now)}
        </span>
      </span>
      <span className={c.chipFlat} aria-hidden="true">
        {label.was
          ? t("progressPage.breakdown.wasLabel", { label: name(label.was) })
          : t("progressPage.noChange")}
      </span>
    </>
  );
}

/** RIGHT's change this week, SOLID now with its change (a grammar row's label, `PointLabel`) and SPEED with its too-slow pips and share; flat blocks while loading (`row` null). */
export async function RowLines({
  spoken,
  row,
  locale,
}: {
  /** The row's name in words, for SOLID's aria label. */
  spoken: string;
  row: BreakdownRow | null;
  /** The static shell's language, in the page's fallback; none is the course's. */
  locale?: InterfaceLang | undefined;
}) {
  const t = await getTranslationsIn(locale);
  const series = row?.series ?? null;
  const chip = (n: number | null) => (
    <WeekChip n={n} first={series?.firstWeek ?? false} locale={locale} />
  );
  const week = row?.week ?? null;
  const slow = points(series?.window.tooSlow ?? null);
  // In whole points, as the share right reads.
  const rightChange =
    week?.right == null || week.before === null
      ? null
      : Math.round(100 * week.right) - Math.round(100 * week.before);
  const words = row?.words ?? null;
  const label = row?.label ?? null;

  return (
    <span className={b.lines}>
      <Line label={t("progressPage.names.right")}>
        {series && chip(rightChange)}
      </Line>
      <Line label={t("progressPage.names.solid")}>
        {series &&
          (label ? (
            <PointLabel spoken={spoken} label={label} locale={locale} />
          ) : (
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
                        name: spoken,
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
              {chip(week?.solidChange ?? null)}
            </>
          ))}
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
