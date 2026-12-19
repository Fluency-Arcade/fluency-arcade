import { useEffect, useEffectEvent, useState } from "react";
import { Animated } from "react-native";

import { LINEAR } from "@/lib/pixelSteps";

/**
 * A value running from 0 to 1 over `ms`, for a sprite's frames, one of its
 * moving parts or one of the web's keyframe animations (`easing` from
 * `keyframes`): on a loop or `once` (then calling `onEnd`), after `delayMs`.
 * `still` holds it at 0, or at 1 with `rest: "end"` (a once-off animation's
 * resting state, where the web's ends). A new `replay` plays it again from
 * the start (the web's restarted animation, as a board jolting on each
 * miss).
 */
export function useSpriteClock({
  ms,
  still,
  once = false,
  delayMs = 0,
  easing = LINEAR,
  replay,
  rest = "start",
  onEnd,
}: {
  ms: number;
  still: boolean;
  once?: boolean;
  delayMs?: number;
  /** A module constant: a new one each render would restart it. */
  easing?: (t: number) => number;
  replay?: number | string;
  rest?: "start" | "end";
  onEnd?: () => void;
}): Animated.Value {
  const resting = still && rest === "end" ? 1 : 0;
  const [clock] = useState(() => new Animated.Value(resting));
  const ended = useEffectEvent(() => onEnd?.());

  useEffect(() => {
    if (still) {
      clock.setValue(resting);

      return;
    }

    clock.setValue(0);
    const play = Animated.timing(clock, {
      toValue: 1,
      duration: ms,
      easing,
      useNativeDriver: true,
    });
    const run = Animated.sequence([
      Animated.delay(delayMs),
      once ? play : Animated.loop(play),
    ]);

    run.start(({ finished }) => {
      if (finished) {
        ended();
      }
    });

    return () => run.stop();
  }, [clock, ms, once, delayMs, easing, still, resting, replay]);

  return clock;
}
