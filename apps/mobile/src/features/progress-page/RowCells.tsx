import type { BreakdownRow } from "@fluency-arcade/core/features/progress-page/breakdown";
import { sparkHeights } from "@fluency-arcade/core/features/progress-page/chartScale";
import type { ReactNode } from "react";
import {
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from "react-native";
import { useTranslations } from "use-intl";

import { colors, fonts } from "@/theme/theme";

import { progressStyles as p } from "./progressStyles";

/** A cell's figures: the value (a grammar row's label after its meter, `lead`), and the change or share too slow beside it. */
export type Figures = { lead?: ReactNode; value: string; side: ReactNode };

/** The small chart's width, which RIGHT spans with the chevron under it. */
export const SPARK_W = 84;

/** A change this week, green up and red down; the dash when there is none yet. */
export function WeekChange({ n }: { n: number | null }) {
  const t = useTranslations();

  if (n === null) {
    return (
      <Text style={[styles.side, p.muted]}>{t("progressPage.noChange")}</Text>
    );
  }

  return (
    <Text style={[styles.side, n > 0 ? p.good : n < 0 ? p.bad : p.muted]}>
      {t("progressPage.breakdown.change", { n })}
    </Text>
  );
}

/** Text in a change's place that isn't a change: a grammar row's label a week ago (`WAS NEW`) or the dash. */
export function FlatSide({ text }: { text: string }) {
  return <Text style={[styles.side, p.muted]}>{text}</Text>;
}

/** SPEED's share too slow beside its time. */
export function SlowShare({ text }: { text: string }) {
  return <Text style={styles.slow}>{text}</Text>;
}

/** A cell: its label over its figures; while loading (`figures` null) the value a flat block and the side unseen, so the row keeps its height. */
export function Cell({
  label,
  figures,
  speed = false,
  style,
}: {
  label: string;
  figures: Figures | null;
  speed?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTranslations();

  return (
    <View style={[styles.cell, style]}>
      <Text style={styles.cellLabel}>{label}</Text>
      <View style={[styles.figure, figures?.lead != null && styles.leadFigure]}>
        {figures ? (
          <>
            {figures.lead}
            <Text style={styles.value}>{figures.value}</Text>
            {figures.side}
          </>
        ) : (
          <>
            <Text
              style={[
                styles.value,
                p.block,
                speed ? styles.speedBlock : styles.cellBlock,
              ]}
            >
              {"\u00a0"}
            </Text>
            <Text style={[speed ? styles.slow : styles.side, styles.unseen]}>
              {speed
                ? t("progressPage.breakdown.slow", { n: 0 })
                : t("progressPage.noChange")}
            </Text>
          </>
        )}
      </View>
    </View>
  );
}

/** The row's small chart: SOLID items at each point of the window (a grammar row's share right, a 0% point a 1px bar), dashed in its first week, empty when never played, a flat block while loading. */
export function Spark({ row }: { row: BreakdownRow | null }) {
  if (!row?.series) {
    return <View style={[styles.spark, row ? null : p.block]} />;
  }

  if (row.series.firstWeek) {
    return <View style={[styles.spark, styles.sparkFirstWeek]} />;
  }

  const heights = sparkHeights(row.by, row.series.points);
  const last = heights.length - 1;

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.spark, styles.sparkBars]}
    >
      {heights.map((h, i) =>
        // Fixed while shown: one bar per point, oldest first.
        h === null ? (
          <View key={i} style={styles.sparkGap} />
        ) : (
          <View
            key={i}
            style={[
              styles.sparkBar,
              i === last && styles.sparkNow,
              { height: `${String(100 * h)}%`, minHeight: 1 },
            ]}
          />
        ),
      )}
    </View>
  );
}

/** The figure lines' heights, which the loading blocks take. */
const VALUE_LINE = 21;
const SIDE_LINE = 16;

const styles = StyleSheet.create({
  cell: { gap: 1, alignItems: "flex-start", minWidth: 0 },
  cellLabel: {
    fontFamily: fonts.pixel,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 1,
    color: colors.muted,
  },
  figure: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "baseline",
    columnGap: 8,
    rowGap: 1,
  },
  leadFigure: { alignItems: "center" },
  value: {
    fontFamily: fonts.pixelBold,
    fontSize: 17,
    lineHeight: VALUE_LINE,
    color: colors.ink,
  },
  side: {
    fontFamily: fonts.pixelBold,
    fontSize: 13,
    lineHeight: SIDE_LINE,
    color: colors.ink,
  },
  slow: {
    fontFamily: fonts.pixel,
    fontSize: 12,
    lineHeight: SIDE_LINE,
    letterSpacing: 1,
    color: colors.softInk,
  },
  cellBlock: { width: 64 },
  speedBlock: { width: 40 },
  unseen: { opacity: 0 },
  spark: { width: SPARK_W, height: 24 },
  sparkBars: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 1,
    borderBottomWidth: 2,
    borderColor: colors.ink,
  },
  sparkFirstWeek: {
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: colors.line,
  },
  sparkBar: { flex: 1, backgroundColor: colors.line },
  sparkGap: { flex: 1 },
  sparkNow: { backgroundColor: colors.player },
});
