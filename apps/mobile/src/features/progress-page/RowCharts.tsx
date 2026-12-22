import {
  type BuiltPlot,
  rightPlot,
  solidPlot,
  speedPlot,
  trendPlot,
} from "@fluency-arcade/core/features/progress-page/chartPlots";
import type {
  ProgressSeries,
  ProgressWindow,
} from "@fluency-arcade/core/features/progress-page/progressSeries";
import { StyleSheet, Text, View } from "react-native";
import { useLocale, useTranslations } from "use-intl";

import { colors, fonts } from "@/theme/theme";

import { Bars } from "./Bars";
import { TABLE_PAD } from "./BreakdownRow";
import { CHARTS_PALE, progressStyles as p } from "./progressStyles";

/** An opened row's plots' height (`--plot-h` in its charts). */
const MINI_PLOT_H = 64;

/** One of an opened row's charts: its name and first → last value, the plot (or the first week's line), then its caption and what it means. */
function MiniChart({
  name,
  plot,
  speed = false,
  caption,
  meaning,
}: {
  name: string;
  plot: BuiltPlot | "firstWeek";
  speed?: boolean;
  caption: string;
  meaning: string;
}) {
  const t = useTranslations();

  return (
    <View style={styles.mini}>
      <View style={styles.miniHead}>
        <Text accessibilityRole="header" style={styles.miniName}>
          {name}
        </Text>
        {plot !== "firstWeek" && (
          // The plot's own label reads first and last out.
          <Text
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={styles.ends}
          >
            {t("progressPage.breakdown.ends", {
              first: plot.from,
              last: plot.to,
            })}
          </Text>
        )}
      </View>
      {plot === "firstWeek" ? (
        <View style={styles.firstWeek}>
          <Text style={styles.firstWeekText}>
            {t("progressPage.firstWeekChart")}
          </Text>
        </View>
      ) : (
        <Bars plot={plot} speed={speed} height={MINI_PLOT_H} />
      )}
      <View style={styles.caption}>
        <Text style={[p.caption, styles.captionText]}>{caption}</Text>
        <Text style={[p.caption, styles.captionText, p.meaning]}>
          {meaning}
        </Text>
      </View>
    </View>
  );
}

/**
 * An opened BREAKDOWN row's three charts (board Pg53DTable): SOLID ITEMS,
 * RIGHT ANSWERS and SPEED with its too slow squares, each over the page's
 * window for the row alone, captioned with what it shows and what it
 * means. `where` names the row in the captions ("in Word Strike"). A
 * grammar row's leave SOLID ITEMS out (`solid` false), one item being only
 * ever 0 or 1 SOLID, as the web's do.
 */
export function RowCharts({
  window,
  series,
  where,
  solid,
}: {
  window: ProgressWindow;
  series: ProgressSeries;
  where: string;
  solid: boolean;
}) {
  const t = useTranslations();
  const lang = useLocale();
  const per = t(`progressPage.per.${window}`);
  const named = t("progressPage.breakdown.per", { where, per });
  const plot = (build: Parameters<typeof trendPlot>[3]) =>
    trendPlot(window, series, named, build, t, lang);

  return (
    <View style={styles.charts}>
      {solid && (
        <MiniChart
          name={t("progressPage.solid.name")}
          plot={plot(solidPlot)}
          caption={t("progressPage.breakdown.solidCaption", { where, per })}
          meaning={t("progressPage.solid.meaning")}
        />
      )}
      <MiniChart
        name={t("progressPage.right.name")}
        plot={plot(rightPlot)}
        caption={`${t("progressPage.breakdown.rightCaption", { where, per })} ${t(`progressPage.right.gaps.${window}`)}`}
        meaning={t("progressPage.right.meaning", {
          typingRace: t("modes.typing-race"),
        })}
      />
      <MiniChart
        name={t("progressPage.speed.name")}
        plot={plot(speedPlot)}
        speed
        caption={t("progressPage.breakdown.speedCaption", { where, per })}
        meaning={t("progressPage.speed.meaning")}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  charts: {
    gap: 18,
    paddingTop: 16,
    paddingHorizontal: TABLE_PAD,
    paddingBottom: 18,
    backgroundColor: CHARTS_PALE,
    borderTopWidth: 3,
    borderColor: colors.track,
  },
  mini: { gap: 6 },
  miniHead: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "baseline",
    columnGap: 8,
    rowGap: 2,
  },
  miniName: {
    fontFamily: fonts.pixelBold,
    fontSize: 12,
    letterSpacing: 2,
    color: colors.ink,
  },
  ends: {
    marginLeft: "auto",
    fontFamily: fonts.pixel,
    fontSize: 12,
    letterSpacing: 1,
    color: colors.softInk,
  },
  firstWeek: {
    alignItems: "center",
    justifyContent: "center",
    height: 82,
    borderWidth: 3,
    borderStyle: "dashed",
    borderColor: colors.line,
  },
  firstWeekText: {
    fontFamily: fonts.words,
    fontSize: 14,
    color: colors.softInk,
  },
  caption: { gap: 4 },
  captionText: { fontSize: 14, lineHeight: 19 },
});
