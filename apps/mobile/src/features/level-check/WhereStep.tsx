import {
  type Band,
  FIRST_WHERE,
  WHERE_ANSWERS,
  type WhereAnswer,
} from "@fluency-arcade/core/features/level-check/levelCheck";
import type { PackShell } from "@fluency-arcade/core/packs/types";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { PixelButton } from "@/components/ui/PixelButton";
import { usePlaySound } from "@/features/sound/usePlaySound";
import { BORDER, colors, fonts, pixelShadow } from "@/theme/theme";

import { levelStyles } from "./levelStyles";

const ANSWERS = Object.keys(WHERE_ANSWERS) as WhereAnswer[];

/** Each answer's bars, rising: how much of the language it knows. */
const BAR_HEIGHTS = ["18%", "41%", "68%", "100%"] as const;

/**
 * WHERE ARE YOU? (board Lv59BPhone, first screen): four tiles in a 2 × 2
 * radio group, A FEW BASICS picked at first so a quick CONTINUE still
 * checks, then CONTINUE.
 */
export function WhereStep({
  pack,
  onContinue,
}: {
  pack: PackShell;
  onContinue: (band: Band | null) => void;
}) {
  const t = useTranslations();
  const playSound = usePlaySound();
  const [where, setWhere] = useState<WhereAnswer>(FIRST_WHERE);
  const { name } = pack.meta.target;

  return (
    <>
      <Text
        accessibilityRole="header"
        style={[levelStyles.heading, levelStyles.screenHeading]}
      >
        {t("levelCheck.whereHeading", { language: name.toUpperCase() })}
      </Text>
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={t("levelCheck.whereLabel", { language: name })}
        style={styles.tiles}
      >
        {ANSWERS.map((w, i) => {
          const on = w === where;

          return (
            <Pressable
              key={w}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              onPress={() => {
                playSound("toggle");
                setWhere(w);
              }}
              style={[styles.tile, on && styles.tileOn]}
            >
              <View style={styles.bars}>
                {BAR_HEIGHTS.map((height, n) => (
                  <View
                    key={height}
                    style={[styles.bar, { height }, n <= i && styles.barOn]}
                  />
                ))}
              </View>
              <Text style={styles.name}>{t(`levelCheck.where.${w}.name`)}</Text>
              <Text style={styles.line}>{t(`levelCheck.where.${w}.line`)}</Text>
            </Pressable>
          );
        })}
      </View>
      <PixelButton
        label={t("levelCheck.continue")}
        onPress={() => onContinue(WHERE_ANSWERS[where])}
        style={[levelStyles.go, styles.go]}
        labelStyle={levelStyles.goLabel}
      />
    </>
  );
}

const styles = StyleSheet.create({
  tiles: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 14,
    // Room for the right column's shadow.
    paddingRight: 8,
  },
  tile: {
    // Two to a row: half the row, less half the gap.
    width: "47.5%",
    flexGrow: 1,
    height: 176,
    justifyContent: "flex-end",
    gap: 6,
    padding: 14,
    backgroundColor: colors.board,
    borderWidth: BORDER,
    borderColor: colors.ink,
    boxShadow: pixelShadow(8),
  },
  tileOn: {
    borderColor: colors.accent,
    boxShadow: pixelShadow(8, colors.accent),
  },
  bars: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 4,
    height: 26,
    marginBottom: "auto",
  },
  bar: { width: 7, backgroundColor: colors.line },
  barOn: { backgroundColor: colors.ink },
  name: {
    fontFamily: fonts.pixelBold,
    fontSize: 15,
    letterSpacing: 2,
    color: colors.ink,
  },
  line: {
    fontFamily: fonts.words,
    fontSize: 14,
    lineHeight: 18,
    color: colors.softInk,
  },
  go: { alignSelf: "stretch", marginRight: 8 },
});
