import { langText } from "@fluency-arcade/core/game/types";
import type { PackShell } from "@fluency-arcade/core/packs/types";
import { Pressable, StyleSheet, View } from "react-native";
import { useTranslations } from "use-intl";

import { LangText } from "@/components/LangText";
import { PixelArt } from "@/components/ui/PixelArt";
import { useSettings } from "@/features/settings/SettingsProvider";
import { usePlaySound } from "@/features/sound/usePlaySound";
import { BORDER, colors } from "@/theme/theme";

/** The web's 5 × 5 arrow between the two languages. */
const ARROW_ROWS = ["00100", "00010", "11111", "00010", "00100"];

/**
 * Study mode's direction switch, the web's `DirectionSwitch`: the two
 * languages' own names with an arrow between, and a switch that is on for
 * target → base. A tap reverses it, remembered on the device.
 */
export function DirectionSwitch({ pack }: { pack: PackShell }) {
  const t = useTranslations();
  const playSound = usePlaySound();
  const { studyDirection, setStudyDirection } = useSettings();
  const { base, target } = pack.meta;
  const on = studyDirection === "toBase";
  const [from, to] = on ? [target, base] : [base, target];

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={`${t("directionSwitch")}: ${from.nativeName} → ${to.nativeName}`}
      accessibilityState={{ checked: on }}
      onPress={() => {
        playSound("toggle");
        setStudyDirection(on ? "toTarget" : "toBase");
      }}
      style={({ pressed }) => [styles.switch, pressed && styles.pressed]}
    >
      <LangText t={langText(from, from.nativeName)} style={styles.name} />
      <PixelArt rows={ARROW_ROWS} px={2} color={colors.board} />
      <LangText t={langText(to, to.nativeName)} style={styles.name} />
      <View style={[styles.track, on && styles.trackOn]}>
        <View style={styles.knob} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  switch: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: 44,
    paddingLeft: 12,
    paddingRight: 10,
    borderWidth: 3,
    borderColor: colors.line,
  },
  pressed: { backgroundColor: colors.tile },
  name: { fontSize: 15, color: colors.board },
  track: {
    flexDirection: "row",
    width: 32,
    height: 18,
    marginLeft: 6,
    padding: 2,
    backgroundColor: colors.tile,
    borderWidth: BORDER / 2,
    borderColor: colors.line,
  },
  trackOn: { justifyContent: "flex-end", backgroundColor: colors.player },
  knob: { width: 10, backgroundColor: colors.board },
});
