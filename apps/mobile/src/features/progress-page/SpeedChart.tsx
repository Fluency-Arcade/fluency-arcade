import {
  points,
  seconds,
  speedPlot,
  trendPlot,
} from "@fluency-arcade/core/features/progress-page/chartPlots";
import type {
  ProgressSeries,
  ProgressWindow,
} from "@fluency-arcade/core/features/progress-page/progressSeries";
import { StyleSheet, Text, View } from "react-native";
import { useLocale, useTranslations } from "use-intl";

import { colors } from "@/theme/theme";

import { progressStyles as p, SPEED_BAR } from "./progressStyles";
import { TrendCard } from "./TrendCard";
import { Change, FirstWeekTag, type Props } from "./TrendCharts";

/** SPEED's key: the bars' average time on the left axis, the squares' share too slow on the right. */
function SpeedKey() {
  const t = useTranslations();

  return (
    <View style={p.key}>
      <View style={p.keyItem}>
        <View style={styles.keyBar} />
        <Text style={p.keyText}>{t("progressPage.speed.timeKey")}</Text>
      </View>
      <View style={p.keyItem}>
        <View style={styles.keyDot} />
        <Text style={p.keyText}>{t("progressPage.speed.slowKey")}</Text>
      </View>
    </View>
  );
}

/** SPEED's figures: the window's average time and share too slow, and their change on the window before. */
function SpeedFigures({
  window,
  series,
}: {
  window: ProgressWindow;
  series: ProgressSeries;
}) {
  const t = useTranslations();
  const now = seconds(series.window.speedMs);
  const then = seconds(series.before?.speedMs ?? null);
  const slowNow = points(series.window.tooSlow);
  const slowThen = points(series.before?.tooSlow ?? null);
  const changes = window !== "all" && !series.firstWeek;

  return (
    <View style={p.figures}>
      <Text style={p.value}>
        {now === null
          ? t("progressPage.none")
          : t("progressPage.seconds", { n: now })}
      </Text>
      {series.firstWeek && <FirstWeekTag />}
      {changes && now !== null && then !== null && (
        <Change
          text={t(`progressPage.secondsChange.${window}`, {
            n: Math.round((now - then) * 10) / 10,
          })}
          good={now <= then}
        />
      )}
      <View style={styles.second}>
        <Text style={p.tag}>
          {slowNow === null
            ? t("progressPage.none")
            : t("progressPage.tooSlow", { n: slowNow })}
        </Text>
        {changes && slowNow !== null && slowThen !== null && (
          <Change
            text={t("progressPage.pointsChange", { n: slowNow - slowThen })}
            good={slowNow <= slowThen}
          />
        )}
      </View>
    </View>
  );
}

/**
 * SPEED: the average time of right answers at each point (bars) and the
 * share of all answers too slow (squares), with the window's figures and
 * their change on the window before. Lower is better for both.
 */
export function SpeedChart({ window, series }: Props) {
  const t = useTranslations();
  const lang = useLocale();
  const per = t(`progressPage.per.${window}`);

  return (
    <TrendCard
      name={t("progressPage.speed.name")}
      chartKey={<SpeedKey />}
      twoAxes
      figures={series && <SpeedFigures window={window} series={series} />}
      plot={
        series ? trendPlot(window, series, per, speedPlot, t, lang) : "loading"
      }
      firstWeekLine={t("progressPage.firstWeekChart")}
      caption={t("progressPage.speed.caption", { per })}
      meaning={t("progressPage.speed.meaning")}
    />
  );
}

const styles = StyleSheet.create({
  keyBar: { width: 8, height: 12, backgroundColor: SPEED_BAR },
  keyDot: { width: 7, height: 7, backgroundColor: colors.wrongInk },
  // The share too slow on its own line, under the time.
  second: { flexDirection: "row", gap: 4, width: "100%" },
});
