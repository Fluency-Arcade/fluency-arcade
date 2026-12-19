import type { Progress } from "@fluency-arcade/core/features/progress-page/progressJson";
import type {
  ProgressSeries,
  ProgressWindow,
} from "@fluency-arcade/core/features/progress-page/progressSeries";
import { dayText } from "@fluency-arcade/core/features/progress-page/progressText";
import { StyleSheet, Text, View } from "react-native";
import { useLocale, useTranslations } from "use-intl";

import { colors, fonts } from "@/theme/theme";

import { CoverageCard } from "./CoverageCard";
import { progressStyles as p } from "./progressStyles";
import { SpeedChart } from "./SpeedChart";
import { RightChart, SolidChart } from "./TrendCharts";
import { WindowSwitch } from "./WindowSwitch";

/** How long the account has played the pack: a flat block while loading. */
function Since({ series }: { series: ProgressSeries | null }) {
  const t = useTranslations();
  const lang = useLocale();

  if (!series) {
    return <View style={[p.block, styles.sinceBlock]} />;
  }

  const { since } = series;

  if (!since) {
    return <Text style={styles.since}>{t("progressPage.firstWeek")}</Text>;
  }

  const date = dayText(since, series.points.at(-1)?.end ?? since, lang);

  return (
    <Text style={styles.since}>
      {series.firstWeek
        ? t("progressPage.firstWeekSince", { date })
        : t("progressPage.since", { date })}
    </Text>
  );
}

/**
 * The Progress page's charts for one pack (round 53, option D's phone
 * boards): the pack and the window switch over SOLID ITEMS, RIGHT ANSWERS,
 * SPEED and PACK COVERAGE, stacked. While `progress` loads (null) every
 * name, key and caption is in place and the numbers and plots are flat
 * blocks the same size, so nothing moves when they arrive.
 */
export function ProgressView({
  language,
  window,
  progress,
}: {
  /** The pack's target language, as the interface names it. */
  language: string;
  window: ProgressWindow;
  /** Null while loading. */
  progress: Progress | null;
}) {
  const series = progress?.series ?? null;

  return (
    <View style={styles.view}>
      <View style={styles.head}>
        <View style={styles.pack}>
          <Text style={styles.lang}>{language.toUpperCase()}</Text>
          <Since series={series} />
        </View>
        <WindowSwitch window={window} />
      </View>
      <View style={styles.cards}>
        <SolidChart window={window} series={series} />
        <RightChart window={window} series={series} />
        <SpeedChart window={window} series={series} />
        <CoverageCard coverage={progress?.coverage ?? null} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  view: { gap: 22 },
  head: { gap: 12, marginRight: 8 },
  // Centred, not on the baseline, so the loading block keeps the line's height.
  pack: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    columnGap: 12,
    rowGap: 4,
  },
  lang: {
    fontFamily: fonts.pixelBold,
    fontSize: 16,
    lineHeight: 18,
    letterSpacing: 3,
    color: colors.board,
  },
  since: {
    fontFamily: fonts.pixel,
    fontSize: 13,
    lineHeight: 16,
    letterSpacing: 1,
    color: colors.line,
  },
  // A light block on the dark grid.
  sinceBlock: {
    width: 160,
    height: 16,
    backgroundColor: "rgba(214, 201, 221, 0.22)",
  },
  cards: { gap: 28, paddingBottom: 8 },
});
