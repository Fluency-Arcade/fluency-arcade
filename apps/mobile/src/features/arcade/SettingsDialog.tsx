import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { PixelArt } from "@/components/ui/PixelArt";
import { PixelButton } from "@/components/ui/PixelButton";
import { PixelDialog } from "@/components/ui/PixelDialog";
import { ToggleRow } from "@/components/ui/ToggleRow";
import { colors, fonts } from "@/theme/theme";

import { CHIP_ICONS, ICON_PX } from "./chipIcons";
import type { GameSetting } from "./useChips";

/**
 * An arcade game's SETTINGS pop-up (#881, the web's #859, boards
 * Rd65ASheetPhone and Rd65AGuestPhone): one row per setting, every value in
 * place and the chosen one gold. A value that doesn't apply now stays,
 * greyed, so the pop-up keeps its size. Settings apply as they are chosen;
 * ×, DONE or the device's back closes it.
 */
export function SettingsDialog({
  settings,
  onClose,
}: {
  settings: readonly GameSetting[];
  onClose: () => void;
}) {
  const t = useTranslations();

  return (
    <PixelDialog title={t("readyChips.settings")} onClose={onClose}>
      <ScrollView contentContainerStyle={styles.body}>
        {settings.map((setting) => (
          <View key={setting.label} style={styles.row}>
            <View style={styles.name}>
              <PixelArt
                rows={CHIP_ICONS[setting.icon]}
                px={ICON_PX}
                color={setting.grey ? colors.muted : colors.ink}
              />
              <Text style={[styles.label, setting.grey && styles.labelGrey]}>
                {setting.label}
              </Text>
            </View>
            <ToggleRow
              label={setting.label}
              options={setting.options.map((o) => ({
                value: o.id,
                label: o.name,
                off: o.off,
              }))}
              value={setting.value}
              onChange={setting.pick}
              onBoard
              cols={setting.cols}
            />
          </View>
        ))}
        <PixelButton label={t("readyChips.done")} onPress={onClose} />
      </ScrollView>
    </PixelDialog>
  );
}

const styles = StyleSheet.create({
  body: { gap: 18, padding: 16 },
  row: { gap: 8 },
  name: { flexDirection: "row", alignItems: "center", gap: 10 },
  label: {
    fontFamily: fonts.pixelBold,
    fontSize: 14,
    letterSpacing: 2,
    color: colors.ink,
    textTransform: "uppercase",
  },
  labelGrey: { color: colors.muted },
});
