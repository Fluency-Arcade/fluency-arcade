import type { DuelState } from "@fluency-arcade/core/game/duel";
import { Animated, StyleSheet, View } from "react-native";
import { useTranslations } from "use-intl";

import { keyframes } from "@/lib/pixelSteps";
import { useReduceMotion } from "@/lib/useReduceMotion";
import { useSpriteClock } from "@/lib/useSpriteClock";
import { colors } from "@/theme/theme";

/** Right answers so far this stage: each is one of the CPU rival's hearts (ADR 0005). */
export function StageProgress({ state }: { state: DuelState }) {
  const t = useTranslations();
  const { hearts, maxHearts, stage, phase, outcome, fxKey } = state;
  const done = maxHearts - hearts.rival;
  // On a comeback the chunk that just broke glints before it settles.
  const glint = phase === "resolving" && outcome?.comeback ? done - 1 : -1;

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={t("stageProgressAria", {
        stage,
        n: done,
        max: maxHearts,
      })}
      accessibilityValue={{ min: 0, max: maxHearts, now: done }}
      style={styles.stage}
    >
      {/* Index keys: the chunks are fixed while shown; a glint is drawn afresh for each outcome. */}
      {Array.from({ length: maxHearts }, (_, i) => (
        <View key={i} style={[styles.chunk, i < done && styles.chunkOn]}>
          {i === glint && <ChunkGlint key={fxKey} />}
        </View>
      ))}
    </View>
  );
}

/** The web's `chunkGlint`: 480 ms of white, teal at 33% and white at 66%, then the chunk's own gold. */
const GLINT = { ms: 480, ...keyframes([0, 0.33, 0.66, 1]) };
const GLINT_WHITE = [1, 0, 1, 0];
const GLINT_TEAL = [0, 1, 0, 0];

/** Over the stage chunk a comeback broke: white, teal, white, then gone; none with Reduce Motion. */
function ChunkGlint() {
  const still = useReduceMotion();
  const clock = useSpriteClock({
    ms: GLINT.ms,
    easing: GLINT.easing,
    still,
    once: true,
  });
  const { inputRange } = GLINT;

  if (still) {
    return null;
  }

  return (
    <>
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          styles.glintWhite,
          {
            opacity: clock.interpolate({
              inputRange,
              outputRange: GLINT_WHITE,
            }),
          },
        ]}
      />
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          styles.glintTeal,
          {
            opacity: clock.interpolate({ inputRange, outputRange: GLINT_TEAL }),
          },
        ]}
      />
    </>
  );
}

const styles = StyleSheet.create({
  stage: { flexDirection: "row", gap: 4, height: 6 },
  chunk: { flex: 1, backgroundColor: colors.track },
  chunkOn: { backgroundColor: colors.accent },
  glintWhite: { backgroundColor: "#fff" },
  glintTeal: { backgroundColor: colors.player },
});
