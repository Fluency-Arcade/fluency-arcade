import type { BreakdownRow } from "@fluency-arcade/core/features/progress-page/breakdown";
import {
  points,
  seconds,
} from "@fluency-arcade/core/features/progress-page/chartPlots";
import { rightChange } from "@fluency-arcade/core/features/progress-page/progressSeries";
import { topicSolid } from "@fluency-arcade/core/features/progress-page/topicSolid";
import type { Label } from "@fluency-arcade/core/features/wordbook/itemLabel";
import { useTranslations } from "use-intl";

import { LabelMeter } from "@/features/wordbook/LabelMeter";

import { type Figures, FlatSide, SlowShare, WeekChange } from "./RowCells";

/** A grammar row's SOLID (`label`): its label after its meter, and the one it had a week ago when different (`WAS NEW`), else the dash; read out with its name. Null for other rows. */
function usePointSolid(
  label: BreakdownRow["label"] | undefined,
  spoken: string,
): { figures: Figures; said: string } | null {
  const t = useTranslations();

  if (!label) {
    return null;
  }

  const name = (l: Label) => t(`wordbook.labels.${l}`);

  return {
    figures: {
      lead: <LabelMeter label={label.now} size={8} />,
      value: name(label.now),
      side: (
        <FlatSide
          text={
            label.was
              ? t("progressPage.breakdown.wasLabel", { label: name(label.was) })
              : t("progressPage.noChange")
          }
        />
      ),
    },
    said: t("progressPage.breakdown.grammarLabelAria", {
      name: spoken,
      label: name(label.now).toLowerCase(),
      was: label.was ? name(label.was).toLowerCase() : "none",
    }),
  };
}

/**
 * A played row's cells' figures, SOLID now (a topic row's out of its
 * words, a grammar row's label with its meter and the label it had a week
 * ago when different, as the web's) and RIGHT over the window each
 * with this week's change and SPEED with the share too slow, and the row
 * read out in words, a sentence per cell; null while loading or never
 * played.
 */
export function useRowFigures(
  row: BreakdownRow | null,
  spoken: string,
): { solid: Figures; right: Figures; speed: Figures; label: string } | null {
  const t = useTranslations();
  const point = usePointSolid(row?.label, spoken);

  if (!row?.series) {
    return null;
  }

  const { series, week, words } = row;
  const topic = topicSolid(series.solid, words, spoken, t);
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
  // A grammar row's label sentence starts with its name.
  const said = [
    ...(point
      ? [point.said]
      : [
          spoken,
          [
            topic?.aria ??
              t("progressPage.breakdown.solidAria", { n: series.solid }),
            ...thisWeek(solidChange),
          ].join(", "),
        ]),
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
    solid: point?.figures ?? {
      value: topic?.value ?? t("progressPage.count", { n: series.solid }),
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
