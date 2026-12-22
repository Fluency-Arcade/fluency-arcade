import {
  pickResult,
  type ScriptLessonState,
} from "@fluency-arcade/core/features/script/scriptLesson";
import { StyleSheet, View } from "react-native";
import { useTranslations } from "use-intl";

import { colors } from "@/theme/theme";

/** A drill's rounds as squares: teal right, red wrong, gold the one shown, light still to come. */
export function RoundSquares({
  state,
}: {
  state: Extract<ScriptLessonState, { step: "drill" | "toneDrill" }>;
}) {
  const t = useTranslations();
  // Once this round is judged, the next one's square is already gold (board ko-D-wrong).
  const now = state.round + (state.picks.length > state.round ? 1 : 0);

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={t("script.progress", {
        n: state.round + 1,
        of: state.rounds.length,
      })}
      style={styles.squares}
    >
      {state.rounds.map((_, i) => {
        const result = pickResult(state, i);

        return (
          <View
            // The rounds are fixed while the drill is shown.
            key={i}
            style={[
              styles.square,
              result === "right" && styles.squareRight,
              result === "wrong" && styles.squareWrong,
              result == null && i === now && styles.squareNow,
            ]}
          />
        );
      })}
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
  squareRight: {
    backgroundColor: colors.player,
    borderColor: colors.playerInk,
  },
  squareWrong: { backgroundColor: colors.rival, borderColor: colors.wrongInk },
  squareNow: { backgroundColor: colors.accent, borderColor: colors.ink },
});
