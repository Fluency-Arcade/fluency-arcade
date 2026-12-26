import {
  type Label,
  LABELS,
} from "@fluency-arcade/core/features/wordbook/itemLabel";
import type { WordbookBoards } from "@fluency-arcade/core/features/wordbook/wordbook";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { colors, fonts } from "@/theme/theme";

import { AllProgress } from "./AllProgress";
import { boardStyles } from "./boardStyles";
import { LABEL_COLOR, LabelMeter } from "./LabelMeter";
import { ProgressCharts } from "./ProgressCharts";

/** Weeks to lay the skeleton's unseen lines out with, as long as an account's usual ones. */
const STILL_WEEKS: WordbookBoards["weeks"] = [10, 12, 14, 16, 18, 28].map(
  (solid) => ({ solid, right: solid / 50 }),
);

/**
 * PROGRESS (board Wb52Progress, narrow): one count per label in the list's
 * order, two to a row, each scrolling to its group (one with no items has
 * none), over the SOLID ITEMS and RIGHT ANSWERS charts. In the
 * account's first week, a line takes the charts' place. ALL PROGRESS
 * under them opens the Progress page. While the Wordbook loads (`loaded`
 * null) it is its own skeleton: the names in place and flat blocks over the
 * numbers' and charts' own lines, so nothing jumps when they arrive.
 */
export function ProgressBoard({
  loaded,
}: {
  loaded: {
    /** The list's label counts. */
    counts: Record<Label, number>;
    weeks: WordbookBoards["weeks"];
    onJump: (label: Label) => void;
  } | null;
}) {
  const t = useTranslations();
  const weeks = loaded?.weeks ?? STILL_WEEKS;
  const firstWeek = weeks.length <= 1;

  return (
    <View style={boardStyles.board}>
      <View style={boardStyles.head}>
        <Text accessibilityRole="header" style={boardStyles.title}>
          {t("wordbook.progress.title")}
        </Text>
        <Text style={[boardStyles.since, !loaded && styles.unseen]}>
          {firstWeek
            ? t("wordbook.progress.firstWeek")
            : t("wordbook.progress.weeks", { n: weeks.length })}
        </Text>
      </View>
      <View style={styles.counts}>
        {LABELS.map((label) => {
          const name = t(`wordbook.labels.${label}`);
          const count = loaded?.counts[label];
          const style = [styles.count, { backgroundColor: LABEL_COLOR[label] }];
          const inner = (
            <>
              <View style={styles.countName}>
                <LabelMeter label={label} size={6} />
                <Text style={styles.countLabel}>{name}</Text>
              </View>
              <View style={!loaded && styles.countBlock}>
                <Text style={[styles.countN, !loaded && styles.unseen]}>
                  {count ?? "00"}
                </Text>
              </View>
            </>
          );

          // A label with no items has no group to jump to.
          return loaded && count ? (
            <Pressable
              key={label}
              accessibilityRole="button"
              accessibilityLabel={t("wordbook.progress.countAria", {
                n: count,
                label: name.toLowerCase(),
              })}
              onPress={() => loaded.onJump(label)}
              style={({ pressed }) => [style, pressed && styles.pressed]}
            >
              {inner}
            </Pressable>
          ) : (
            <View key={label} accessible style={style}>
              {inner}
            </View>
          );
        })}
      </View>
      {firstWeek ? (
        <Text style={[boardStyles.text, styles.muted]}>
          {t("wordbook.progress.firstWeekBody")}
        </Text>
      ) : (
        <ProgressCharts weeks={weeks} still={!loaded} />
      )}
      <AllProgress still={!loaded} />
    </View>
  );
}

const styles = StyleSheet.create({
  counts: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  // Two to a row: half the row less half the gap.
  count: {
    width: "48.5%",
    flexGrow: 1,
    gap: 6,
    paddingHorizontal: 8,
    paddingTop: 6,
    paddingBottom: 8,
    borderWidth: 3,
    borderColor: colors.ink,
  },
  // Pressed in, as a button.
  pressed: { transform: [{ translateX: 2 }, { translateY: 2 }] },
  // On a narrow phone a long name goes under its meter.
  countName: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    columnGap: 6,
    rowGap: 4,
  },
  countLabel: {
    flexShrink: 1,
    fontFamily: fonts.pixel,
    fontSize: 12,
    letterSpacing: 1,
    color: colors.ink,
  },
  countN: {
    fontFamily: fonts.pixelBold,
    fontSize: 22,
    lineHeight: 24,
    color: colors.ink,
  },
  countBlock: {
    alignSelf: "flex-start",
    backgroundColor: colors.skeletonInk,
  },
  unseen: { opacity: 0 },
  muted: { color: colors.softInk },
});
