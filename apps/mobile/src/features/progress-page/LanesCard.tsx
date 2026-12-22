import {
  type BuiltPlot,
  rightPlot,
  slowPlot,
  solidPlot,
  speedPlot,
  trendPlot,
} from "@fluency-arcade/core/features/progress-page/chartPlots";
import { pointText } from "@fluency-arcade/core/features/progress-page/figureText";
import type {
  ProgressSeries,
  ProgressWindow,
} from "@fluency-arcade/core/features/progress-page/progressSeries";
import { StyleSheet, Text, View } from "react-native";
import { useLocale, useTranslations } from "use-intl";

import { colors, fonts } from "@/theme/theme";

import { Bars } from "./Bars";
import { DATES_H, progressStyles as p } from "./progressStyles";
import { WeekSquares } from "./WeekSquares";

/** The lanes, top to bottom, each with the plot it draws and its height (SLOW's shorter). */
const LANES = [
  { kind: "solid", build: solidPlot, height: 53 },
  { kind: "right", build: rightPlot, height: 53 },
  { kind: "speed", build: speedPlot, height: 53 },
  { kind: "slow", build: slowPlot, height: 32 },
] as const;

/** The gap between the lanes and the dates under them. */
const ROW_GAP = 6;

/** The four lanes' room, which the first week's squares fill. */
const LANES_H =
  LANES.reduce((h, lane) => h + lane.height, 0) + (LANES.length - 1) * ROW_GAP;

/** The lanes as three columns, as the web's grid, so every lane's bars start and end alike: the names, the bars with the dates under them, the newest values; each bar a flat block while loading (`plots` null). */
function Lanes({
  names,
  plots,
  values,
}: {
  names: Record<(typeof LANES)[number]["kind"], string>;
  plots: (BuiltPlot | "firstWeek")[] | null;
  values: Record<(typeof LANES)[number]["kind"], string> | null;
}) {
  const dates = plots?.[0];
  const ends =
    dates === undefined || dates === "firstWeek"
      ? null
      : [dates.xStart, dates.xEnd];

  return (
    <View style={styles.columns}>
      <View style={styles.column}>
        {LANES.map(({ kind, height }) => (
          <View key={kind} style={[styles.cell, { height }]}>
            <Text numberOfLines={1} style={styles.laneName}>
              {names[kind]}
            </Text>
          </View>
        ))}
      </View>
      <View style={[styles.column, styles.barsColumn]}>
        {LANES.map(({ kind, height }, i) => {
          const plot = plots?.[i];

          return plot === undefined || plot === "firstWeek" ? (
            <View key={kind} style={[p.block, { height }]} />
          ) : (
            <Bars
              key={kind}
              heights={plot.heights}
              kind={kind}
              aria={plot.aria}
              height={height}
            />
          );
        })}
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={p.dates}
        >
          <Text style={p.dateText}>{ends?.[0]}</Text>
          <Text style={p.dateText}>{ends?.[1]}</Text>
        </View>
      </View>
      <View style={[styles.column, styles.valuesColumn]}>
        {LANES.map(({ kind, height }) => (
          <View key={kind} style={[styles.cell, { height }]}>
            <Text numberOfLines={1} style={styles.laneValue}>
              {values?.[kind]}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

/**
 * EACH DAY, WEEK or MONTH (round 73, option B; the web's `LanesCard`):
 * SOLID, RIGHT, SPEED and SLOW as lanes of bars over one time axis, each
 * named on the left with its newest point's value on the right, the first
 * and last dates under the bars. In the first week the seven squares
 * fill the lanes' room; while loading (`series` null) each lane is a flat
 * block.
 */
export function LanesCard({
  window,
  series,
}: {
  window: ProgressWindow;
  series: ProgressSeries | null;
}) {
  const t = useTranslations();
  const lang = useLocale();
  const per = t(`progressPage.per.${window}`);
  const names = {
    solid: t("progressPage.names.solid"),
    right: t("progressPage.names.right"),
    speed: t("progressPage.speed.name"),
    slow: t("progressPage.names.slow"),
  };
  const newest = series?.points.at(-1);
  const values = newest ? pointText(t, newest) : null;
  const plots = series
    ? LANES.map(({ build }) => trendPlot(window, series, per, build, t, lang))
    : null;

  return (
    <View style={p.card}>
      <Text accessibilityRole="header" style={p.name}>
        {t(`progressPage.each.${window}`)}
      </Text>
      {series?.firstWeek ? (
        <View style={styles.column}>
          <WeekSquares series={series} height={LANES_H} />
          <View style={styles.noDates} />
        </View>
      ) : (
        <Lanes names={names} plots={plots} values={values} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  columns: { flexDirection: "row", columnGap: 14 },
  column: { gap: ROW_GAP },
  barsColumn: { flex: 1, minWidth: 0 },
  valuesColumn: { minWidth: 40, alignItems: "flex-end" },
  cell: { justifyContent: "center" },
  laneName: {
    fontFamily: fonts.pixelBold,
    fontSize: 12,
    letterSpacing: 2,
    color: colors.ink,
  },
  laneValue: {
    fontFamily: fonts.pixelBold,
    fontSize: 14,
    color: colors.ink,
  },
  noDates: { height: DATES_H },
});
