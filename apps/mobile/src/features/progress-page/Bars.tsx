import type { Plot } from "@fluency-arcade/core/features/progress-page/chartPlots";
import { StyleSheet, Text, View } from "react-native";

import { colors, fonts } from "@/theme/theme";

import { PLOT_H, SPEED_BAR } from "./progressStyles";

/** A plot's axis ends, top then bottom, kept from screen readers: the chart's name reads them. The left axis's line up against the bars. */
function Axis({
  ends,
  width,
  height,
  left = false,
}: {
  ends?: readonly string[];
  width: number;
  height: number;
  left?: boolean;
}) {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.y, left && styles.yLeft, { width, height }]}
    >
      {ends?.map((end, i) => (
        // Fixed: the top end, then the bottom.
        <Text key={i} style={styles.axisText}>
          {end}
        </Text>
      ))}
    </View>
  );
}

/** The left axis's width, and the right's (SPEED's squares) or none. */
export const axisWidths = (speed: boolean) =>
  speed ? ([40, 36] as const) : ([52, 0] as const);

/**
 * A plot's bars over its two grid lines, oldest first and the newest in
 * teal, with the axis ends beside them and the dates under them; SPEED's
 * bars are lighter, with its too slow squares on the right axis. An opened
 * BREAKDOWN row's plots are lower (`height`).
 */
export function Bars({
  plot,
  speed,
  height = PLOT_H,
}: {
  plot: Plot;
  speed: boolean;
  height?: number;
}) {
  const [left, right] = axisWidths(speed);
  const last = plot.heights.length - 1;

  return (
    <View style={styles.plot}>
      <View style={styles.row}>
        <Axis ends={[plot.yTop, plot.yBot]} width={left} height={height} left />
        <View
          accessible
          accessibilityLabel={plot.aria}
          style={[styles.bars, { height }]}
        >
          <View style={[styles.grid, styles.gridTop]} />
          <View style={[styles.grid, styles.gridMid]} />
          {plot.heights.map((h, i) => {
            const mark = plot.marks?.[i];

            return (
              // Fixed while shown: one slot per point, oldest first.
              <View key={i} style={styles.slot}>
                <View
                  style={[
                    styles.bar,
                    speed && styles.barSpeed,
                    i === last && styles.barNow,
                    { height: `${String(100 * h)}%` },
                  ]}
                />
                {mark != null && (
                  <View
                    style={[styles.dot, { bottom: `${String(100 * mark)}%` }]}
                  />
                )}
              </View>
            );
          })}
        </View>
        <Axis ends={plot.y2} width={right} height={height} />
      </View>
      <XAxis speed={speed} ends={[plot.xStart, plot.xEnd]} />
    </View>
  );
}

/** The dates under a plot, its oldest and newest ends; empty while loading. */
export function XAxis({
  speed,
  ends,
}: {
  speed: boolean;
  ends?: readonly [string, string];
}) {
  const [left, right] = axisWidths(speed);

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.x, { marginLeft: left + GAP, marginRight: right + GAP }]}
    >
      {ends?.map((end, i) => (
        // Fixed: the oldest end, then the newest.
        <Text key={i} style={styles.axisText}>
          {end}
        </Text>
      ))}
    </View>
  );
}

/** The plot's column gap, between the axes and the bars. */
const GAP = 8;

const styles = StyleSheet.create({
  plot: { gap: 6 },
  row: { flexDirection: "row", columnGap: GAP },
  y: { justifyContent: "space-between" },
  yLeft: { alignItems: "flex-end" },
  axisText: {
    fontFamily: fonts.pixel,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 1,
    color: colors.muted,
  },
  bars: {
    flex: 1,
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 2,
    borderBottomWidth: 3,
    borderColor: colors.ink,
  },
  // The two grid lines, at the top and halfway up.
  grid: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: colors.track,
  },
  gridTop: { top: 0 },
  gridMid: { top: "50%" },
  slot: { flex: 1, height: "100%", justifyContent: "flex-end" },
  bar: { width: "100%", backgroundColor: colors.line },
  barSpeed: { backgroundColor: SPEED_BAR },
  barNow: { backgroundColor: colors.player },
  // A 7px square edged 1px in the board's colour, centred on its value.
  dot: {
    position: "absolute",
    left: "50%",
    width: 9,
    height: 9,
    marginLeft: -4,
    marginBottom: -4,
    backgroundColor: colors.wrongInk,
    borderWidth: 1,
    borderColor: colors.board,
  },
  x: { flexDirection: "row", justifyContent: "space-between", height: 14 },
});
