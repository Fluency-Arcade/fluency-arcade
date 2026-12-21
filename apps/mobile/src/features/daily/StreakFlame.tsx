import { Animated, Image, StyleSheet, View } from "react-native";

import { keyframes, stepRange } from "@/lib/pixelSteps";
import { useReduceMotion } from "@/lib/useReduceMotion";
import { useSpriteClock } from "@/lib/useSpriteClock";

import flameSheet from "../../../assets/brand/daily/flame.png";
import flameGrey from "../../../assets/brand/daily/flameGrey.png";

/** One frame: the flame's 16 × 20 art pixels at the web phone's 40 × 50. */
const FRAME = { width: 40, height: 50 };
/** The web's `flameFlicker` (dailyDone.module.css): the sheet's 3 frames, 480ms a loop. */
const FLICKER_MS = 480;
const FLICKER = stepRange(3, 0, -3 * FRAME.width);
/** The web's `flameGrow`: 700ms after 300ms, in 4 steps to 0.4 of its size, then 4 to full. */
const GROW_DELAY_MS = 300;
const GROW_MS = 700;
const GROW = keyframes([0, 0.25, 1], 4);

/**
 * The streak card's pixel flame (round 69): grows up from its bottom, then
 * flickers; still at full size under Reduce Motion. `dim`, offline or after
 * the day changed: faded and grey, and still. Decorative.
 */
export function StreakFlame({ dim = false }: { dim?: boolean }) {
  const reduce = useReduceMotion();
  const flicker = useSpriteClock({ ms: FLICKER_MS, still: reduce || dim });
  const grow = useSpriteClock({
    ms: GROW_MS,
    delayMs: GROW_DELAY_MS,
    easing: GROW.easing,
    once: true,
    still: reduce || dim,
    rest: "end",
  });

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={styles.frame}
    >
      {dim ? (
        <Image source={flameGrey} style={[FRAME, styles.dim]} />
      ) : (
        <Animated.View
          style={[
            styles.frame,
            {
              transform: [
                {
                  scale: grow.interpolate({
                    inputRange: GROW.inputRange,
                    outputRange: [0, 0.4, 1],
                  }),
                },
              ],
            },
          ]}
        >
          <Animated.Image
            source={flameSheet}
            style={[
              styles.sheet,
              { transform: [{ translateX: flicker.interpolate(FLICKER) }] },
            ]}
          />
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { ...FRAME, overflow: "hidden", transformOrigin: "50% 100%" },
  sheet: { width: 3 * FRAME.width, height: FRAME.height },
  dim: { opacity: 0.35 },
});
