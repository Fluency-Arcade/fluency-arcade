import { type ReactNode, useEffect, useState } from "react";
import { AccessibilityInfo } from "react-native";

import { ReduceMotionContext } from "@/lib/useReduceMotion";

/**
 * Reads the device's Reduce Motion once for the whole app and follows its
 * changes, so each animation knows it from its first frame (a read of its
 * own would start the motion before the answer came back).
 */
export function ReduceMotionProvider({ children }: { children: ReactNode }) {
  const [reduce, setReduce] = useState(false);

  useEffect(() => {
    let live = true;
    const load = async () => {
      const enabled = await AccessibilityInfo.isReduceMotionEnabled();

      if (live) {
        setReduce(enabled);
      }
    };

    void load();
    const subscription = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      setReduce,
    );

    return () => {
      live = false;
      subscription.remove();
    };
  }, []);

  return <ReduceMotionContext value={reduce}>{children}</ReduceMotionContext>;
}
