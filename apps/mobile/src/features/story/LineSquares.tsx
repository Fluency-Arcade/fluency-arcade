import type { ProgressSquare } from "@fluency-arcade/core/game/progressSquares";
import { StyleSheet, View } from "react-native";

import { colors } from "@/theme/theme";

/** A line's square: said already (LISTEN), right, missed, the one now, or still to come. */
export type LineSquare = ProgressSquare | "heard";

const SQUARE_COLOR: Record<LineSquare, string> = {
  heard: colors.muted,
  right: colors.player,
  missed: colors.rival,
  now: colors.accent,
  toCome: colors.track,
};

/** One square per line of the scene (boards St57BListen, St57BEasy, St57BOver). */
export function LineSquares({
  states,
  label,
}: {
  states: readonly LineSquare[];
  label: string;
}) {
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={label}
      style={styles.squares}
    >
      {/* Index keys: fixed while shown, one square per line of the scene. */}
      {states.map((state, i) => (
        <View
          key={i}
          style={[styles.square, { backgroundColor: SQUARE_COLOR[state] }]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  squares: { flexDirection: "row", gap: 4, height: 8 },
  square: { flex: 1 },
});
