import type { SquareMark } from "@fluency-arcade/core/features/lessons/lessonDrill";
import { StyleSheet, View } from "react-native";
import { useTranslations } from "use-intl";

import { colors } from "@/theme/theme";

/** A drill's rounds as squares: teal right, red wrong, gold the one asked, light still to come. `round` (0-based) is the one read out. */
export function Squares({
  marks,
  round,
}: {
  marks: readonly SquareMark[];
  round: number;
}) {
  const t = useTranslations();

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={t("script.progress", {
        n: round + 1,
        of: marks.length,
      })}
      style={styles.squares}
    >
      {marks.map((mark, i) => (
        // The rounds are fixed while the drill is shown.
        <View
          key={i}
          style={[styles.square, mark !== "later" && styles[mark]]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  squares: { flexDirection: "row", gap: 5 },
  square: {
    width: 16,
    height: 16,
    backgroundColor: colors.track,
    borderWidth: 2,
    borderColor: colors.line,
  },
  right: { backgroundColor: colors.player, borderColor: colors.playerInk },
  wrong: { backgroundColor: colors.rival, borderColor: colors.wrongInk },
  now: { backgroundColor: colors.accent, borderColor: colors.ink },
});
