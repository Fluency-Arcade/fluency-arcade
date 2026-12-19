import { useEffect, useEffectEvent, useState } from "react";
import { Animated } from "react-native";

import { LINEAR } from "@/lib/pixelSteps";

/**
 * A value running from 0 to 1 over `ms`, for a sprite's frames, one of its
 * moving parts or one of the web's keyframe animations (`easing` from
 * `keyframes`): on a loop or `once` (then calling `onEnd`), after `delayMs`.
 * `still` holds it at 0. A new `replay` plays it again from the start (the
 * web's restarted animation, as a board jolting on each miss).
 */
export function useSpriteClock({
  ms,
  still,
  once = false,
  delayMs = 0,
  easing = LINEAR,
  replay,
  onEnd,
}: {
  ms: number;
  still: boolean;
  once?: boolean;
  delayMs?: number;
  /** A module constant: a new one each render would restart it. */
  easing?: (t: number) => number;
  replay?: number | string;
  onEnd?: () => void;
}): Animated.Value {
  const [clock] = useState(() => new Animated.Value(0));
  const ended = useEffectEvent(() => onEnd?.());

  useEffect(() => {
    clock.setValue(0);

    if (still) {
      return;
    }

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
  }, [clock, ms, once, delayMs, easing, still, replay]);

  return clock;
}
