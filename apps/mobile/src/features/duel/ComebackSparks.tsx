import { Animated, StyleSheet, View } from "react-native";

import { keyframes } from "@/lib/pixelSteps";
import { useSpriteClock } from "@/lib/useSpriteClock";
import { colors } from "@/theme/theme";

/** Where each spark flies from the prompt's middle, in ems of the prompt (the web's `.spark:nth-child` offsets). */
const SPARKS = [
  [-2.5, -0.85],
  [-2.9, 0.1],
  [-2.2, 0.85],
  [2.5, -0.85],
  [2.9, 0.1],
  [2.2, 0.85],
  [-0.4, -1.15],
  [0.4, 1.15],
] as const;

/** The web's `spark`: 480 ms in 4 steps, flying out, and fading over its last quarter. */
const FLY = { ms: 480, ...keyframes([0, 1], 4) };
const FADE = { ms: 480, ...keyframes([0, 0.75, 1], 4) };
const FADE_OPACITY = [1, 1, 0];

/**
 * Pixel sparks that burst off the prompt on a comeback, `em` (the prompt's
 * font size) setting how far they fly. Left out with Reduce Motion by the
 * prompt.
 */
export function ComebackSparks({ em }: { em: number }) {
  const fly = useSpriteClock({
    ms: FLY.ms,
    easing: FLY.easing,
    still: false,
    once: true,
  });
  const fade = useSpriteClock({
    ms: FADE.ms,
    easing: FADE.easing,
    still: false,
    once: true,
  });
  const opacity = fade.interpolate({
    inputRange: FADE.inputRange,
    outputRange: FADE_OPACITY,
  });

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {/* Index keys: the sparks are fixed. */}
      {SPARKS.map(([dx, dy], i) => {
        // Every other spark is smaller, and every third from the first is teal (the web's nth-child rules).
        const size = i % 2 ? 10 : 14;

        return (
          <Animated.View
            key={i}
            style={[
              styles.spark,
              {
                width: size,
                height: size,
                marginLeft: -size / 2,
                marginTop: -size / 2,
                backgroundColor: i % 3 ? colors.accent : colors.player,
                opacity,
                transform: [
                  {
                    translateX: fly.interpolate({
                      inputRange: FLY.inputRange,
                      outputRange: [0, dx * em],
                    }),
                  },
                  {
                    translateY: fly.interpolate({
                      inputRange: FLY.inputRange,
                      outputRange: [0, dy * em],
                    }),
                  },
                ],
              },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  spark: { position: "absolute", top: "50%", left: "50%" },
});
