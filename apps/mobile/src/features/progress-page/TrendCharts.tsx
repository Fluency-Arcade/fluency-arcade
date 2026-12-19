import {
  points,
  rightPlot,
  solidPlot,
  trendPlot,
} from "@fluency-arcade/core/features/progress-page/chartPlots";
import type {
  ProgressSeries,
  ProgressWindow,
} from "@fluency-arcade/core/features/progress-page/progressSeries";
import { Text, View } from "react-native";
import { useLocale, useTranslations } from "use-intl";

import { progressStyles as p } from "./progressStyles";
import { TrendCard } from "./TrendCard";

export type Props = {
  window: ProgressWindow;
  /** Null while loading. */
  series: ProgressSeries | null;
};

/** A change, green when it is good (up, or down for SPEED's lower-is-better figures). */
export function Change({ text, good }: { text: string; good: boolean }) {
  return <Text style={[p.tag, good ? p.good : p.bad]}>{text}</Text>;
}

/** The first week's tag where a change would go. */
export function FirstWeekTag() {
  const t = useTranslations();

  return <Text style={[p.tag, p.muted]}>{t("progressPage.firstWeek")}</Text>;
}

/** SOLID ITEMS: how many items were SOLID at each point, with the count now and its change over the window. */
export function SolidChart({ window, series }: Props) {
  const t = useTranslations();
  const lang = useLocale();
  const per = t(`progressPage.per.${window}`);
  const change = series?.solidChange ?? null;

  return (
    <TrendCard
      name={t("progressPage.solid.name")}
      solidMark
      figures={
        series && (
          <View style={p.figures}>
            <Text style={p.value}>
              {t("progressPage.count", { n: series.solid })}
            </Text>
            {series.firstWeek ? (
              <FirstWeekTag />
            ) : (
              window !== "all" &&
              change !== null && (
                <Change
                  text={t(`progressPage.change.${window}`, { n: change })}
                  good={change >= 0}
                />
              )
            )}
          </View>
        )
      }
      plot={
        series ? trendPlot(window, series, per, solidPlot, t, lang) : "loading"
      }
      firstWeekLine={t("progressPage.firstWeekChart")}
      caption={t("progressPage.solid.caption", { per })}
      meaning={t("progressPage.solid.meaning")}
    />
  );
}

/** RIGHT ANSWERS: the share right at each point, with the window's share and its change on the window before. */
export function RightChart({ window, series }: Props) {
  const t = useTranslations();
  const lang = useLocale();
  const per = t(`progressPage.per.${window}`);
  const now = points(series?.window.right ?? null);
  const then = points(series?.before?.right ?? null);

  return (
    <TrendCard
      name={t("progressPage.right.name")}
      figures={
        series && (
          <View style={p.figures}>
            <Text style={p.value}>
              {now === null
                ? t("progressPage.none")
                : t("progressPage.percent", { n: now })}
            </Text>
            {series.firstWeek ? (
              <FirstWeekTag />
            ) : (
              window !== "all" &&
              now !== null &&
              then !== null && (
                <Change
                  text={t(`progressPage.change.${window}`, { n: now - then })}
                  good={now >= then}
                />
              )
            )}
          </View>
        )
      }
      plot={
        series ? trendPlot(window, series, per, rightPlot, t, lang) : "loading"
      }
      firstWeekLine={t("progressPage.firstWeekChart")}
      caption={`${t("progressPage.right.caption", { per })} ${t(`progressPage.right.gaps.${window}`)}`}
      meaning={t("progressPage.right.meaning", {
        typingRace: t("modes.typing-race"),
      })}
    />
  );
}
