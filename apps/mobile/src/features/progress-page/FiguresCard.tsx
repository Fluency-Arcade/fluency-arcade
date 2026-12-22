import {
  points,
  seconds,
} from "@fluency-arcade/core/features/progress-page/chartPlots";
import type {
  ProgressSeries,
  ProgressWindow,
} from "@fluency-arcade/core/features/progress-page/progressSeries";
import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { colors, fonts } from "@/theme/theme";

import { Chip, FirstWeekTag } from "./Chip";
import { progressStyles as p } from "./progressStyles";
import { Ring } from "./Ring";

type Translator = ReturnType<typeof useTranslations<never>>;

const diff = (now: number | null, then: number | null) =>
  now === null || then === null ? null : Math.round((now - then) * 10) / 10;

/** SOLID's name, with the three squares that mark it. */
function SolidName({ name }: { name: string }) {
  return (
    <View style={styles.nameLine}>
      <View style={styles.solidMark}>
        <View style={styles.markSquare} />
        <View style={styles.markSquare} />
        <View style={styles.markSquare} />
      </View>
      <Text style={p.name}>{name}</Text>
    </View>
  );
}

/** One figure as its medal shows it: the ring's share (none: SPEED's dashed circle), the figure, the change and how it reads. */
type Figure = {
  name: ReactNode;
  share: readonly (number | null)[];
  /** The figure, null with no answers. */
  value: number | null;
  text: (n: number) => string;
  ring: (n: number) => string;
  under?: string;
  change: number | null;
  lowerIsBetter?: boolean;
  changeKey?: "change" | "secondsChange" | "shareChange";
};

/** The four figures of `series` (round 73, option B, as the web's); SOLID's ring is out of the pack's `total` items. */
function figures(t: Translator, s: ProgressSeries, total: number): Figure[] {
  const w = s.window;
  const pct = (n: number) => t("progressPage.percent", { n });
  const right = points(w.right);
  const speed = seconds(w.speedMs);
  const slow = points(w.tooSlow);

  return [
    {
      name: <SolidName name={t("progressPage.names.solid")} />,
      share: [total > 0 ? s.solid / total : null],
      value: s.solid,
      text: (n) => t("progressPage.count", { n }),
      ring: (solid) => t("progressPage.rings.solid", { solid, total }),
      under: t("progressPage.of", { n: total }),
      change: s.solidChange,
    },
    {
      name: <Text style={p.name}>{t("progressPage.names.right")}</Text>,
      share: [w.right],
      value: right,
      text: pct,
      ring: (n) => t("progressPage.rings.right", { n }),
      change: diff(right, points(s.before?.right ?? null)),
      changeKey: "shareChange",
    },
    {
      name: <Text style={p.name}>{t("progressPage.speed.name")}</Text>,
      share: [],
      value: speed,
      text: (n) => t("progressPage.seconds", { n }),
      ring: (n) => t("progressPage.rings.speed", { n }),
      change: diff(speed, seconds(s.before?.speedMs ?? null)),
      lowerIsBetter: true,
      changeKey: "secondsChange",
    },
    {
      name: <Text style={p.name}>{t("progressPage.names.tooSlow")}</Text>,
      share: [w.tooSlow],
      value: slow,
      text: pct,
      ring: (n) => t("progressPage.rings.tooSlow", { n }),
      change: diff(slow, points(s.before?.tooSlow ?? null)),
      lowerIsBetter: true,
      changeKey: "shareChange",
    },
  ];
}

/** The names while loading, in the loaded order. */
const NAMES = (t: Translator) => [
  <SolidName key="solid" name={t("progressPage.names.solid")} />,
  ...(["names.right", "speed.name", "names.tooSlow"] as const).map((k) => (
    <Text key={k} style={p.name}>
      {t(`progressPage.${k}`)}
    </Text>
  )),
];

/** The figure rings' size and stroke: the web's 112px ring, shown at a phone's 90. */
const RING = { size: 112, thick: 0.13, style: { width: 90 } } as const;

/** One figure: its ring with the figure in it, its name and its change chip (FIRST WEEK in the first week, the dash under ALL TIME). */
function Medal({
  f,
  window,
  firstWeek,
}: {
  f: Figure;
  window: ProgressWindow;
  firstWeek: boolean;
}) {
  const t = useTranslations();
  const change = window === "all" ? null : f.change;

  return (
    <View style={styles.medal}>
      <Ring
        {...RING}
        shares={f.share}
        label={
          f.value === null ? t("progressPage.rings.none") : f.ring(f.value)
        }
      >
        <Text numberOfLines={1} style={styles.figure}>
          {f.value === null ? t("progressPage.none") : f.text(f.value)}
        </Text>
        {f.under && (
          <Text numberOfLines={1} style={p.under}>
            {f.under}
          </Text>
        )}
      </Ring>
      {f.name}
      {firstWeek ? (
        <FirstWeekTag />
      ) : (
        <Chip
          n={change}
          lowerIsBetter={f.lowerIsBetter}
          unit={f.text}
          aria={
            change === null || window === "all"
              ? null
              : t(`progressPage.${f.changeKey ?? "change"}.${window}`, {
                  n: change,
                })
          }
        />
      )}
    </View>
  );
}

/**
 * The window's figures (round 73, option B; the web's `FiguresCard`, two
 * by two as its phone board): SOLID, RIGHT, SPEED and TOO SLOW, each a
 * ring with its figure in it and its change on the window before under
 * it. While loading (`series` null) the rings are tracks and the figures
 * and chips flat blocks.
 */
export function FiguresCard({
  window,
  series,
  total,
}: {
  window: ProgressWindow;
  series: ProgressSeries | null;
  /** The pack's items, all PACK COVERAGE's tiers together. */
  total: number;
}) {
  const t = useTranslations();

  return (
    <View style={[p.card, styles.medals]}>
      {series
        ? figures(t, series, total).map((f, i) => (
            // Fixed while shown: the four figures in order.
            <Medal key={i} f={f} window={window} firstWeek={series.firstWeek} />
          ))
        : NAMES(t).map((name, i) => (
            // Fixed while shown: the four figures in order.
            <View key={i} style={styles.medal}>
              <Ring {...RING} shares={i === 2 ? [] : [null]} label={null}>
                <View style={[p.block, styles.figureBlock]} />
              </Ring>
              {name}
              <View style={[p.block, p.chipBlock]} />
            </View>
          ))}
    </View>
  );
}

const styles = StyleSheet.create({
  // Two by two, 14 between the rows and 8 between the columns.
  medals: {
    flexDirection: "row",
    flexWrap: "wrap",
    rowGap: 14,
    columnGap: 8,
  },
  medal: {
    flexBasis: "40%",
    flexGrow: 1,
    alignItems: "center",
    gap: 6,
    minWidth: 0,
  },
  nameLine: { flexDirection: "row", alignItems: "center", gap: 8 },
  solidMark: { flexDirection: "row", gap: 2 },
  markSquare: { width: 6, height: 6, backgroundColor: colors.ink },
  figure: {
    fontFamily: fonts.pixelBold,
    fontSize: 23,
    lineHeight: 23,
    letterSpacing: 1,
    color: colors.ink,
  },
  figureBlock: { width: 36, height: 18 },
});
