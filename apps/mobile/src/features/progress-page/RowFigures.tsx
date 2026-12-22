import type { BreakdownRow } from "@fluency-arcade/core/features/progress-page/breakdown";
import {
  points,
  seconds,
} from "@fluency-arcade/core/features/progress-page/chartPlots";
import { rightChange } from "@fluency-arcade/core/features/progress-page/progressSeries";
import { useTranslations } from "use-intl";

import { type Figures, SlowShare, WeekChange } from "./RowCells";

/**
 * A played row's cells' figures, SOLID now (a topic row's out of its
 * words, as the web's) and RIGHT over the window each
 * with this week's change and SPEED with the share too slow, and the row
 * read out in words, a sentence per cell; null while loading or never
 * played.
 */
export function useRowFigures(
  row: BreakdownRow | null,
  spoken: string,
): { solid: Figures; right: Figures; speed: Figures; label: string } | null {
  const t = useTranslations();

  if (!row?.series) {
    return null;
  }

  const { series, week, words } = row;
  const right = points(series.window.right);
  const speed = seconds(series.window.speedMs);
  const slow = points(series.window.tooSlow);
  const none = t("progressPage.none");
  const rightWeek = rightChange(week);
  const solidChange = week?.solidChange ?? null;
  const thisWeek = (n: number | null) =>
    n === null
      ? []
      : [
          t("progressPage.breakdown.changeAria", {
            change: t("progressPage.breakdown.change", { n }),
          }),
        ];
  const said = [
    spoken,
    [
      words === null
        ? t("progressPage.breakdown.solidAria", { n: series.solid })
        : t("progressPage.breakdown.topicSolidAria", {
            solid: series.solid,
            words,
            share: Math.round((100 * series.solid) / words),
            name: spoken,
          }),
      ...thisWeek(solidChange),
    ].join(", "),
    [
      right === null
        ? t("progressPage.rings.none")
        : t("progressPage.rings.right", { n: right }),
      ...thisWeek(rightWeek),
    ].join(", "),
    speed === null
      ? t("progressPage.rings.none")
      : [
          t("progressPage.rings.speed", { n: speed }),
          ...(slow === null
            ? []
            : [t("progressPage.rings.tooSlow", { n: slow })]),
        ].join(", "),
  ];

  return {
    solid: {
      value:
        words === null
          ? t("progressPage.count", { n: series.solid })
          : t("progressPage.breakdown.topicSolid", {
              solid: series.solid,
              words,
            }),
      side: <WeekChange n={solidChange} />,
    },
    right: {
      value: right === null ? none : t("progressPage.percent", { n: right }),
      side: <WeekChange n={rightWeek} />,
    },
    speed: {
      value: speed === null ? none : t("progressPage.seconds", { n: speed }),
      side: (
        <SlowShare
          text={
            slow === null ? none : t("progressPage.breakdown.slow", { n: slow })
          }
        />
      ),
    },
    label: said.join(". "),
  };
}
