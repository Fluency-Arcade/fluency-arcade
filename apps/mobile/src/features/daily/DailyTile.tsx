import { StyleSheet, View, type ViewStyle } from "react-native";

import { PixelArt } from "@/components/ui/PixelArt";
import { colors, pixelShadow } from "@/theme/theme";

/** The web tile's pixel tick (8 × 8) and cross (7 × 7). */
const TICK = [
  "00000000",
  "00000011",
  "00000110",
  "11001100",
  "01111000",
  "00110000",
  "00000000",
  "00000000",
] as const;
const CROSS = [
  "1100011",
  "0110110",
  "0011100",
  "0001000",
  "0011100",
  "0110110",
  "1100011",
] as const;

/**
 * One of DAILY DONE's scoreboard tiles (round 69, Dd69FinalPhone): a teal
 * tile with a pixel tick for an item right, a red one with a cross for a
 * miss, its mark about half the tile (`px` points an art pixel). Drawn for
 * its look only; the count beside it is what's read.
 */
export function DailyTile({
  right,
  px = 3,
  style,
}: {
  right: boolean;
  px?: number;
  style?: ViewStyle;
}) {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.tile, right ? styles.right : styles.missed, style]}
    >
      <PixelArt rows={right ? TICK : CROSS} px={px} color={colors.board} />
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: colors.ink,
    boxShadow: pixelShadow(3, colors.ink),
  },
  right: { backgroundColor: colors.player },
  missed: { backgroundColor: colors.rival },
});
