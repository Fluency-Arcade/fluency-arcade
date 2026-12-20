import type { Topic } from "@fluency-arcade/core/packs/topics";
import { useEffect, useEffectEvent } from "react";

import { keyOwnedElsewhere, numberKey } from "@/lib/keys";
import { useEscape } from "@/lib/useEscape";

/**
 * TOPICS YOU KNOW?'s keys (#996): number keys pick the offered topics' tiles
 * (those `canPick` allows), Enter is CHECK and Escape is SKIP.
 */
export function useTopicKeys(
  offered: readonly Topic[],
  canPick: (topic: Topic) => boolean,
  onPick: (topic: Topic) => void,
  onCheck: () => void,
  onSkip: () => void,
) {
  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (keyOwnedElsewhere(e)) {
      return;
    }

    const n = numberKey(e, offered.length);
    const topic = n === undefined ? undefined : offered.at(n - 1);

    if (topic && canPick(topic)) {
      onPick(topic);
    } else if (e.key === "Enter" && !e.repeat) {
      // Enter on a focused tile is CHECK too, not a tap.
      e.preventDefault();
      onCheck();
    }
  });

  useEffect(() => {
    window.addEventListener("keydown", onKey);

    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Before a retake's BACK, which also listens for Escape.
  useEscape(onSkip, { inner: true });
}
