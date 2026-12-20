import { type ReactNode, useState } from "react";
import { Animated, type ViewStyle } from "react-native";

import { stepRange } from "@/lib/pixelSteps";
import { useReduceMotion } from "@/lib/useReduceMotion";
import { useSpriteClock } from "@/lib/useSpriteClock";

import { pt } from "./sceneLayout";

/**
 * A traveller moving along the platform once, in even steps, never eased
 * (the web's `stepUp`, `walkUp`, `leave` and `stompOff`): from `from` art
 * pixels to `to` over `ms`, in `steps` jumps, then `onEnd`. `gone` hides
 * them once there (walked off). With Reduce Motion they are there at once.
 */
export function Stepping({
  from,
  to = 0,
  ms,
  steps,
  gone = false,
  onEnd,
  style,
  children,
}: {
  from: number;
  to?: number;
  ms: number;
  steps: number;
  gone?: boolean;
  onEnd?: () => void;
  style: ViewStyle;
  children: ReactNode;
}) {
  const still = useReduceMotion();
  const [there, setThere] = useState(false);
  const clock = useSpriteClock({
    ms,
    still,
    once: true,
    rest: "end",
    onEnd: () => {
      setThere(true);
      onEnd?.();
    },
  });

  if (gone && (there || still)) {
    return null;
  }

  return (
    <Animated.View
      style={[
        style,
        {
          // Each step holds until the next; the last lands on `to`.
          transform: [
            {
              translateX:
                there || still
                  ? pt(to)
                  : clock.interpolate(stepRange(steps, pt(from), pt(to))),
            },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}
