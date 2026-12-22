import { GAME_NAME } from "@fluency-arcade/core/config/game";
import { useState } from "react";
import { Animated, StyleSheet, View } from "react-native";

import { gridCells, keyframes } from "@/lib/pixelSteps";
import { useReduceMotion } from "@/lib/useReduceMotion";
import { useSpriteClock } from "@/lib/useSpriteClock";

import logoRise from "../../../assets/brand/logoRise.png";

/** One frame: the logo's 92 × 34 art pixels, drawn at 3 points each. */
const FRAME = { width: 276, height: 102 };
/** The web's 12-frame strip split into 3 rows of 4, under a GPU's texture width at @3x. */
const PER_ROW = 4;
const FRAMES = Array.from({ length: 12 }, (_, i) => i);
/** The web's `logoRise` (nav.module.css): 1320ms, the empty chart held 400ms, then a frame at each keyframe. */
const RISE_MS = 1320;
const RISE = keyframes([
  0, 0.30303, 0.36364, 0.42424, 0.48485, 0.54545, 0.60606, 0.66667, 0.72727,
  0.81818, 0.90909, 1,
]);
const CELLS = gridCells(FRAMES, PER_ROW);

/**
 * The language step's logo, rising in once (the web's `Brand` on the
 * language step): the hi-score bars grow and the meter fills, ending on the
 * still logo, which is all Reduce Motion shows. The rise waits for the sheet
 * to load, so its first frames are seen.
 */
export function LogoRise() {
  const reduce = useReduceMotion();
  const [loaded, setLoaded] = useState(false);
  const clock = useSpriteClock({
    ms: RISE_MS,
    easing: RISE.easing,
    once: true,
    still: reduce || !loaded,
    rest: reduce ? "end" : "start",
  });

  const translateX = clock.interpolate({
    inputRange: RISE.inputRange,
    outputRange: CELLS.columns.map((column) => -column * FRAME.width),
  });
  const translateY = clock.interpolate({
    inputRange: RISE.inputRange,
    outputRange: CELLS.rows.map((row) => -row * FRAME.height),
  });

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={GAME_NAME}
      style={styles.frame}
    >
      <Animated.Image
        source={logoRise}
        // Android fades a new image in over 300 ms; the logo shows at once.
        fadeDuration={0}
        onLoad={() => setLoaded(true)}
        style={[styles.sheet, { transform: [{ translateX }, { translateY }] }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { ...FRAME, overflow: "hidden" },
  sheet: {
    width: PER_ROW * FRAME.width,
    height: (FRAMES.length / PER_ROW) * FRAME.height,
  },
});
