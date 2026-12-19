import type { Plot } from "@fluency-arcade/core/features/progress-page/chartPlots";
import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";

import { colors, fonts } from "@/theme/theme";

import { axisWidths, Bars, XAxis } from "./Bars";
import {
  FIGURES_H,
  FIGURES_WIDE_H,
  PLOT_H,
  progressStyles as p,
} from "./progressStyles";

/** SOLID ITEMS's three filled squares, its label's meter. */
function SolidMark() {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={styles.solidMark}
    >
      <View style={styles.solidSquare} />
      <View style={styles.solidSquare} />
      <View style={styles.solidSquare} />
    </View>
  );
}

/** A card's caption: what it shows, then what it means. */
export function Caption({
  caption,
  meaning,
}: {
  caption: string;
  meaning: string;
}) {
  return (
    <View style={styles.caption}>
      <Text style={p.caption}>{caption}</Text>
      <Text style={[p.caption, p.meaning]}>{meaning}</Text>
    </View>
  );
}

/**
 * One captioned trend chart (board Pg53DChart): its name, the window's
 * figures, a key when it has two kinds of mark, the plot, then what it
 * shows and what it means. The name, key and caption are there at once;
 * the figures and plot are flat blocks while loading, and in the
 * account's first week a line takes the plot's place.
 */
export function TrendCard({
  name,
  solidMark = false,
  figures,
  chartKey,
  twoAxes = false,
  plot,
  firstWeekLine,
  caption,
  meaning,
}: {
  name: string;
  solidMark?: boolean;
  /** Null while loading. */
  figures: ReactNode | null;
  chartKey?: ReactNode;
  /** SPEED's plot: bars on the left axis, too slow squares on the right. */
  twoAxes?: boolean;
  plot: Plot | "loading" | "firstWeek";
  firstWeekLine: string;
  caption: string;
  meaning: string;
}) {
  const [left, right] = axisWidths(twoAxes);

  return (
    <View style={p.card}>
      <View style={styles.head}>
        <View style={styles.nameRow}>
          {solidMark && <SolidMark />}
          <Text accessibilityRole="header" style={p.name}>
            {name}
          </Text>
        </View>
        {figures ?? (
          <View
            style={[p.block, twoAxes ? styles.figuresWide : styles.figures]}
          />
        )}
      </View>
      {chartKey}
      {plot === "loading" || plot === "firstWeek" ? (
        <View style={styles.plot}>
          <View
            style={[
              styles.stand,
              { marginLeft: left + 8, marginRight: right + 8 },
            ]}
          >
            {plot === "loading" ? (
              <View style={[p.block, styles.fill]} />
            ) : (
              <View style={[styles.fill, styles.firstWeek]}>
                <Text style={styles.firstWeekText}>{firstWeekLine}</Text>
              </View>
            )}
          </View>
          <XAxis speed={twoAxes} />
        </View>
      ) : (
        <Bars plot={plot} speed={twoAxes} />
      )}
      <Caption caption={caption} meaning={meaning} />
    </View>
  );
}

const styles = StyleSheet.create({
  caption: { gap: 4 },
  head: { gap: 6, alignItems: "flex-start", minHeight: 24 },
  nameRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  solidMark: { flexDirection: "row", gap: 2 },
  solidSquare: { width: 8, height: 8, backgroundColor: colors.ink },
  figures: { width: 150, height: FIGURES_H },
  figuresWide: { width: 220, height: FIGURES_WIDE_H },
  plot: { gap: 6 },
  stand: { height: PLOT_H },
  fill: { flex: 1 },
  firstWeek: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 3,
    borderStyle: "dashed",
    borderColor: colors.line,
  },
  firstWeekText: {
    fontFamily: fonts.words,
    fontSize: 15,
    lineHeight: 20,
    color: colors.softInk,
    textAlign: "center",
  },
});
