import { secondsText } from "@fluency-arcade/core/features/wordbook/rowText";
import {
  laneOf,
  LANES,
} from "@fluency-arcade/core/features/wordbook/speedLanes";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { colors, fonts } from "@/theme/theme";

import { INSET, LaneLine, LaneMisses, type LaneSeries } from "./LaneLine";

/** The charts' heights, the web's: the TYPICAL SPEED chart's and a BY GAME row's (`mini`), and their plots' within them. */
const BIG = 200;
const MINI = 72;
const BIG_PAD = { top: 8, bottom: 6 };

/** The room at the TYPICAL SPEED chart's right for its lanes' names, the longest of every interface language (LANGSAM). */
export const LANE_NAMES = 60;
/** Under a BY GAME row's plot, its misses' row. */
const MINI_PAD = { top: 8, bottom: 20 };

const LANE_COLOURS = {
  slow: colors.wrongPale,
  ok: colors.track,
  fast: "#d9f5f0",
} as const;

/** A chart's name for screen readers: each game's typical speed in every slot with right answers, and a BY GAME row's misses. */
function useChartName(series: LaneSeries[], from: string, mini: boolean) {
  const t = useTranslations();
  const nameOf = (line: LaneSeries) => {
    const points = line.slots.flatMap(({ typicalMs: ms }) =>
      ms === null
        ? []
        : [
            t("wordStats.point", {
              time: secondsText(ms, t),
              lane: t(`wordStats.lanes.${laneOf(ms)}`),
            }),
          ],
    );
    const label =
      points.length > 0
        ? t("wordStats.chartAria", {
            game: line.name,
            from,
            // Hermes has no `Intl.ListFormat`.
            points: points.join(", "),
          })
        : t("wordStats.chartEmpty", { game: line.name, from });
    const missed = line.slots.reduce((n, slot) => n + slot.misses, 0);

    return mini && missed > 0
      ? t("wordStats.chartMissed", { label, n: missed })
      : label;
  };

  return series.map(nameOf).join(". ");
}

/**
 * A speed lanes chart (round 72 v2, B · Speed lanes), the web's `LaneChart`
 * in plain views: the FAST, OK and SLOW lanes, and each game's typical speed
 * as a line, one point per time slot that has right answers. The TYPICAL
 * SPEED chart names its lanes on the right; a BY GAME row's (`mini`) shows
 * its misses as ✕ under their slot instead.
 */
export function LaneChart({
  series,
  from,
  mini = false,
}: {
  series: LaneSeries[];
  /** The first day under the chart, as shown ("20 NOV"), for its name. */
  from: string;
  mini?: boolean;
}) {
  const t = useTranslations();
  // The plot's width, measured: the lines' segments are drawn in points.
  const [width, setWidth] = useState(0);
  const pad = mini ? MINI_PAD : BIG_PAD;
  const height = (mini ? MINI : BIG) - pad.top - pad.bottom;

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={useChartName(series, from, mini)}
      style={mini ? styles.mini : styles.big}
    >
      <View
        style={styles.plot}
        onLayout={(e) => {
          setWidth(e.nativeEvent.layout.width);
        }}
      >
        {LANES.map(({ lane, from: bottom, to }) => (
          <View
            key={lane}
            style={[
              styles.lane,
              {
                bottom: `${String(100 * bottom)}%`,
                height: `${String(100 * (to - bottom))}%`,
                backgroundColor: LANE_COLOURS[lane],
              },
            ]}
          >
            {!mini && (
              <Text style={styles.laneName}>
                {t(`wordStats.lanes.${lane}`)}
              </Text>
            )}
          </View>
        ))}
        {width > 0 &&
          series.map((line) => (
            <LaneLine
              key={line.look}
              line={line}
              width={width - 2 * INSET}
              height={height}
            />
          ))}
      </View>
      {mini && width > 0 && (
        <View style={styles.misses}>
          {series.map((line) => (
            <LaneMisses key={line.look} line={line} width={width - 2 * INSET} />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  big: {
    height: BIG,
    paddingTop: BIG_PAD.top,
    paddingRight: LANE_NAMES,
    paddingBottom: BIG_PAD.bottom,
  },
  mini: {
    height: MINI,
    paddingTop: MINI_PAD.top,
    paddingBottom: MINI_PAD.bottom,
  },
  plot: { flex: 1 },
  lane: { position: "absolute", right: 0, left: 0 },
  laneName: {
    position: "absolute",
    top: "50%",
    left: "100%",
    marginTop: -7,
    marginLeft: 4,
    fontFamily: fonts.pixel,
    fontSize: 12,
    lineHeight: 14,
    letterSpacing: 1,
    color: colors.muted,
  },
  misses: {
    position: "absolute",
    right: INSET,
    bottom: 0,
    left: INSET,
    height: 14,
  },
});
