import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { PixelArt } from "@/components/ui/PixelArt";
import { usePlaySound } from "@/features/sound/usePlaySound";
import { colors, fonts, pixelShadow } from "@/theme/theme";

import { CHIP_ICONS } from "./chipIcons";
import { HowToDialog } from "./HowToDialog";
import type { Chip } from "./useChips";

/** A chip icon's art pixel, in points. */
const ICON_PX = 2;

/**
 * A game's settings on its ready screen (#823, round 64 look E, boards
 * Ar64E*Phone): under START, one chip per setting showing its value and
 * dots for where it sits, which a tap steps on, then ? for HOW TO PLAY
 * (`steps` and `rules`, in a dialog), and a line saying so.
 */
export function ReadyChips({
  chips,
  steps,
  rules,
}: {
  chips: readonly Chip[];
  steps: readonly string[];
  rules: readonly string[];
}) {
  const t = useTranslations();
  const [open, setOpen] = useState(false);
  const playSound = usePlaySound();

  return (
    <View style={styles.wrap}>
      <View
        accessibilityRole="toolbar"
        accessibilityLabel={t("readyChips.label")}
        style={styles.chips}
      >
        {chips.map((chip) => (
          <Pressable
            key={chip.label}
            accessibilityRole="button"
            accessibilityLabel={t("readyChips.chipAria", {
              label: chip.label,
              value: chip.value,
            })}
            onPress={() => {
              playSound("toggle");
              chip.onStep();
            }}
            style={({ pressed }) => [styles.chip, pressed && styles.pressed]}
          >
            <PixelArt
              rows={CHIP_ICONS[chip.icon]}
              px={ICON_PX}
              color={colors.ink}
            />
            <View style={styles.value}>
              <Text style={styles.valueText}>{chip.value}</Text>
              <View style={styles.dots}>
                {Array.from({ length: chip.of }, (_, i) => (
                  <View
                    key={i}
                    style={[styles.dot, i === chip.at && styles.dotOn]}
                  />
                ))}
              </View>
            </View>
          </Pressable>
        ))}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("readyChips.howToAria")}
          onPress={() => {
            playSound("toggle");
            setOpen(true);
          }}
          style={({ pressed }) => [
            styles.chip,
            styles.help,
            pressed && styles.pressed,
          ]}
        >
          <PixelArt rows={CHIP_ICONS.help} px={ICON_PX} color={colors.ink} />
        </Pressable>
      </View>
      {chips.length > 0 && (
        <Text style={styles.hint}>{t("readyChips.hintTouch")}</Text>
      )}
      {open && (
        <HowToDialog
          steps={steps}
          rules={rules}
          onClose={() => setOpen(false)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: "center", gap: 10 },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 6,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    height: 44,
    paddingHorizontal: 8,
    backgroundColor: colors.board,
    borderWidth: 3,
    borderColor: colors.ink,
    boxShadow: pixelShadow(3, colors.ink),
  },
  help: { justifyContent: "center", width: 44, paddingHorizontal: 0 },
  // Pressed in: the chip moves onto its shadow.
  pressed: { transform: [{ translateX: 2 }, { translateY: 2 }] },
  value: { gap: 4 },
  valueText: {
    fontFamily: fonts.pixelBold,
    fontSize: 13,
    lineHeight: 14,
    letterSpacing: 1,
    color: colors.ink,
  },
  dots: { flexDirection: "row", gap: 3 },
  dot: { width: 5, height: 5, backgroundColor: colors.line },
  dotOn: { backgroundColor: colors.ink },
  hint: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    fontFamily: fonts.pixel,
    fontSize: 11,
    letterSpacing: 2,
    color: colors.board,
    backgroundColor: colors.ink,
  },
});
