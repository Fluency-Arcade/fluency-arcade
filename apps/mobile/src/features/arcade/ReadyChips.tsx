import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { PixelArt } from "@/components/ui/PixelArt";
import { usePlaySound } from "@/features/sound/usePlaySound";
import { colors, fonts, pixelShadow } from "@/theme/theme";

import { CHIP_ICONS, ICON_PX } from "./chipIcons";
import { HowToDialog } from "./HowToDialog";
import { SettingsDialog } from "./SettingsDialog";
import type { DifficultyChip, GameSetting } from "./useChips";

/**
 * A game's row under START (#881, the web's #859, round 65 option A,
 * boards Rd65AU*Phone): the difficulty chip, which a tap steps, SETTINGS,
 * which opens the game's other settings in a pop-up (none for a game with
 * no other settings, as Ticket office's `Rd65ATicketPhone`), and ? for HOW TO PLAY
 * (`steps` and `rules`). Nothing in the row changes size as the settings
 * change: the difficulty chip is as wide as its widest value, with dots
 * for where it sits.
 */
export function ReadyChips({
  difficulty,
  settings,
  steps,
  rules,
}: {
  difficulty: DifficultyChip;
  settings: readonly GameSetting[];
  steps: readonly string[];
  rules: readonly string[];
}) {
  const t = useTranslations();
  const [open, setOpen] = useState<"settings" | "howTo" | null>(null);
  const playSound = usePlaySound();
  const press = (then: () => void) => () => {
    playSound("toggle");
    then();
  };

  return (
    <View
      accessibilityRole="toolbar"
      accessibilityLabel={t("readyChips.label")}
      style={styles.chips}
    >
      <Difficulty chip={difficulty} onPress={press(difficulty.onStep)} />
      {settings.length > 0 && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("readyChips.settings")}
          onPress={press(() => setOpen("settings"))}
          style={({ pressed }) => [styles.chip, pressed && styles.pressed]}
        >
          <PixelArt
            rows={CHIP_ICONS.settings}
            px={ICON_PX}
            color={colors.ink}
          />
          <Text style={styles.value}>{t("readyChips.settings")}</Text>
        </Pressable>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("readyChips.howToAria")}
        onPress={press(() => setOpen("howTo"))}
        style={({ pressed }) => [
          styles.chip,
          styles.help,
          pressed && styles.pressed,
        ]}
      >
        <PixelArt rows={CHIP_ICONS.help} px={ICON_PX} color={colors.ink} />
      </Pressable>
      {open === "settings" && (
        <SettingsDialog settings={settings} onClose={() => setOpen(null)} />
      )}
      {open === "howTo" && (
        <HowToDialog
          steps={steps}
          rules={rules}
          onClose={() => setOpen(null)}
        />
      )}
    </View>
  );
}

/**
 * The difficulty chip: every value in one column, only the chosen one with
 * height, so the chip keeps the widest one's width, with dots for where it
 * sits.
 */
function Difficulty({
  chip,
  onPress,
}: {
  chip: DifficultyChip;
  onPress: () => void;
}) {
  const t = useTranslations();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t("readyChips.chipAria", {
        label: chip.label,
        value: chip.names[chip.at] ?? "",
      })}
      onPress={onPress}
      style={({ pressed }) => [styles.chip, pressed && styles.pressed]}
    >
      <PixelArt rows={CHIP_ICONS.bars} px={ICON_PX} color={colors.ink} />
      <View style={styles.values}>
        <View>
          {chip.names.map((name, i) => (
            <Text
              key={name}
              style={[styles.value, i !== chip.at && styles.off]}
            >
              {name}
            </Text>
          ))}
        </View>
        <View style={styles.dots}>
          {chip.names.map((name, i) => (
            <View
              key={name}
              style={[styles.dot, i === chip.at && styles.dotOn]}
            />
          ))}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: "row", justifyContent: "center", gap: 6 },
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
  value: {
    fontFamily: fonts.pixelBold,
    fontSize: 13,
    lineHeight: 14,
    letterSpacing: 1,
    color: colors.ink,
  },
  values: { gap: 4 },
  dots: { flexDirection: "row", gap: 3 },
  dot: { width: 5, height: 5, backgroundColor: colors.line },
  dotOn: { backgroundColor: colors.ink },
  // A value not chosen: it keeps its width in the column but takes no height.
  off: { height: 0, opacity: 0 },
});
