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
    return (
      <Text numberOfLines={1} style={styles.since}>
        {t("progressPage.firstWeek")}
      </Text>
    );
  }

  const date = dayText(since, series.points.at(-1)?.end ?? since, lang);

  return (
    <Text numberOfLines={1} style={styles.since}>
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

/** The since line's height, which its loading block takes. */
const SINCE_LINE = 16;

const styles = StyleSheet.create({
  view: { gap: 22 },
  head: { gap: 12, marginRight: 8 },
  // One line, centred rather than on the baseline, so the loading block keeps
  // its height; a since line too long for a narrow phone ends in an ellipsis.
  pack: { flexDirection: "row", alignItems: "center", columnGap: 12 },
  lang: {
    fontFamily: fonts.pixelBold,
    fontSize: 16,
    lineHeight: 18,
    letterSpacing: 3,
    color: colors.board,
  },
  since: {
    fontFamily: fonts.pixel,
    flexShrink: 1,
    fontSize: 13,
    lineHeight: SINCE_LINE,
    letterSpacing: 1,
    color: colors.line,
  },
  // A light block on the dark grid.
  sinceBlock: {
    width: 160,
    height: SINCE_LINE,
    backgroundColor: "rgba(214, 201, 221, 0.22)",
  },
  cards: { gap: 28, paddingBottom: 8 },
});
