import type { ProgressWindow } from "@fluency-arcade/core/features/progress-page/progressSeries";
import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { colors, fonts } from "@/theme/theme";

import { Chip, ChipSlot, FirstWeekTag } from "./Chip";
import { progressStyles as p } from "./progressStyles";
import { Ring } from "./Ring";

/** One figure as its medal shows it: the ring's share (none: SPEED's dashed circle), the figure, the change and how it reads. */
export type Figure = {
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

/** The figure rings' size and stroke: the web's 112px ring, shown at a phone's 90. */
export const RING = { size: 112, thick: 0.13, style: { width: 90 } } as const;

/** One figure: its ring with the figure in it, its name and its change chip (FIRST WEEK in the first week, the dash under ALL TIME). */
export function Medal({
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
      <ChipSlot>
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
      </ChipSlot>
    </View>
  );
}

const styles = StyleSheet.create({
  medal: {
    flexBasis: "40%",
    flexGrow: 1,
    alignItems: "center",
    gap: 6,
    minWidth: 0,
  },
  figure: {
    fontFamily: fonts.pixelBold,
    fontSize: 23,
    lineHeight: 23,
    letterSpacing: 1,
    color: colors.ink,
  },
});

/** A medal's look, which the loading medals take too. */
export const medalStyle = styles.medal;
