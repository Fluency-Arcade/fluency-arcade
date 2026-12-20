import { Animated, StyleSheet, View } from "react-native";

import { ART, heldRange } from "@/lib/pixelSteps";
import { useSpriteClock } from "@/lib/useSpriteClock";
import { colors } from "@/theme/theme";

import stikSheet from "../../../assets/brand/wordbies/stikSheet.png";
import {
  HOP,
  LOOK,
  ORBIT,
  STIK_ART,
  STIK_SIZE,
  type StikPose,
  WOBBLE,
} from "./stikArt";

/** As degrees, for a rotation. */
const degrees = ({
  inputRange,
  outputRange,
}: ReturnType<typeof heldRange>) => ({
  inputRange,
  outputRange: outputRange.map((d) => `${String(d)}deg`),
});

/** The web's reduced-motion frame: the first idle frame, whatever the pose. */
const STILL_CELLS = [[0, 0]] as const;

/**
 * One pose drawn from the sheet, with wait's look around, cheer's hop and
 * dizzy's wobble and stars. `still` holds the first idle frame, facing
 * right, as the web's reduced motion does.
 */
export function StikDrawing({
  pose,
  ms,
  still,
  onEnd,
}: {
  pose: StikPose;
  /** How long a pose played once lasts. */
  ms: number;
  still: boolean;
  onEnd?: () => void;
}) {
  const art = STIK_ART[pose];
  const once = "once" in art;
  const frames = useSpriteClock({ ms: once ? ms : art.ms, still, once, onEnd });
  const hops = pose === "cheer" && !still;
  const dizzy = pose === "dizzy";
  const sway = useSpriteClock({
    ms: hops ? HOP.ms : WOBBLE.ms,
    still: !(hops || dizzy) || still,
  });
  const look = useSpriteClock({
    ms: LOOK.ms,
    still: pose !== "wait" || still,
  });
  const cells = still ? STILL_CELLS : art.cells;
  const at = (values: readonly number[]) =>
    frames.interpolate(heldRange(values));

  return (
    <Animated.View
      style={{
        ...STIK_SIZE,
        transformOrigin: "50% 100%",
        transform: [
          {
            translateY: hops
              ? sway.interpolate(heldRange(HOP.y.map((y) => y * ART)))
              : 0,
          },
          {
            scaleX:
              pose === "wait" && !still
                ? look.interpolate(heldRange(LOOK.scaleX))
                : 1,
          },
          {
            rotate:
              dizzy && !still
                ? sway.interpolate(degrees(heldRange(WOBBLE.deg)))
                : "0deg",
          },
        ],
      }}
    >
      <View style={styles.frame}>
        <Animated.Image
          source={stikSheet}
          // Android fades a new image in over 300 ms; Stik shows at once.
          fadeDuration={0}
          style={[
            styles.sheet,
            {
              transform: [
                {
                  translateX: at(cells.map(([c]) => -c * STIK_SIZE.width)),
                },
                {
                  translateY: at(cells.map(([, r]) => -r * STIK_SIZE.height)),
                },
              ],
            },
          ]}
        />
      </View>
      {dizzy && <DizzyStars still={still} />}
    </Animated.View>
  );
}

/**
 * Dizzy's two stars circling his head, half a circle apart. Still, both sit
 * over the middle of his head, as on the web with its orbit stopped.
 */
function DizzyStars({ still }: { still: boolean }) {
  const orbit = useSpriteClock({ ms: ORBIT.ms, still });
  // Where a star is on its circle, `ahead` quarters on from the first.
  const orbitAt = (path: readonly number[], ahead: number) =>
    still
      ? 0
      : orbit.interpolate(
          heldRange(path.map((_, i) => path[(i + ahead) % path.length] * ART)),
        );
  const star = (ahead: number) => [
    styles.star,
    {
      transform: [
        { translateX: orbitAt(ORBIT.x, ahead) },
        { translateY: orbitAt(ORBIT.y, ahead) },
      ],
    },
  ];

  return (
    <>
      <Animated.View style={star(0)} />
      <Animated.View style={star(2)} />
    </>
  );
}

const styles = StyleSheet.create({
  frame: { ...STIK_SIZE, overflow: "hidden" },
  // The sheet: 8 columns, a row each for idle, right and miss.
  sheet: { width: 8 * STIK_SIZE.width, height: 3 * STIK_SIZE.height },
  // A dizzy star: three art pixels of yellow edged in ink, over his head.
  star: {
    position: "absolute",
    top: -ART,
    left: "50%",
    width: 3 * ART,
    height: 3 * ART,
    backgroundColor: colors.accent,
    boxShadow: `0 0 0 ${String(ART)}px ${colors.ink}`,
  },
});
