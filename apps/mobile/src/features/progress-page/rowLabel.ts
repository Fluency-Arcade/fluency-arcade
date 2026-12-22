import type { BreakdownRow } from "@fluency-arcade/core/features/progress-page/breakdown";
import {
  points,
  seconds,
} from "@fluency-arcade/core/features/progress-page/chartPlots";
import { rightChange } from "@fluency-arcade/core/features/progress-page/progressSeries";
import { topicSolid } from "@fluency-arcade/core/features/progress-page/topicSolid";
import type { Label } from "@fluency-arcade/core/features/wordbook/itemLabel";
import type { useTranslations } from "use-intl";

/**
 * A played row's card read out in words, as its button's label: its name
 * and SOLID now (a topic row's out of its words, a grammar row's label and
 * the one it had a week ago), RIGHT over the window and SPEED with the
 * share too slow, each with this week's change, a sentence each.
 */
export function rowLabel(
  row: BreakdownRow & { series: NonNullable<BreakdownRow["series"]> },
  spoken: string,
  t: ReturnType<typeof useTranslations<never>>,
) {
  const { series, week, words, label } = row;
  const topic = topicSolid(series.solid, words, spoken, t);
  const right = points(series.window.right);
  const speed = seconds(series.window.speedMs);
  const slow = points(series.window.tooSlow);
  const name = (l: Label) => t(`wordbook.labels.${l}`).toLowerCase();
  const thisWeek = (n: number | null) =>
    n === null || series.firstWeek
      ? []
      : [
          t("progressPage.breakdown.changeAria", {
            change: t("progressPage.breakdown.change", { n }),
          }),
        ];
  // A grammar row's label sentence starts with its name.
  const solid = label
    ? [
        t("progressPage.breakdown.grammarLabelAria", {
          name: spoken,
          label: name(label.now),
          was: label.was ? name(label.was) : "none",
        }),
      ]
    : [
        spoken,
        [
          topic?.aria ??
            t("progressPage.breakdown.solidAria", { n: series.solid }),
          ...thisWeek(week?.solidChange ?? null),
        ].join(", "),
      ];

  return [
    ...solid,
    [
      right === null
        ? t("progressPage.rings.none")
        : t("progressPage.rings.right", { n: right }),
      ...thisWeek(rightChange(week)),
    ].join(", "),
    speed === null
      ? t("progressPage.rings.none")
      : [
          t("progressPage.rings.speed", { n: speed }),
          ...(slow === null
            ? []
            : [t("progressPage.rings.tooSlow", { n: slow })]),
        ].join(", "),
  ].join(". ");
}
