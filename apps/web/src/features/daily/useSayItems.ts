import type { PackShell } from "@fluency-arcade/core/packs/types";
import { useEffect, useEffectEvent, useState } from "react";

import { useSpeech } from "@/features/sound/useSpeech";

/**
 * Says the learn screen's items with Listening's voices: one item, or all of
 * them in order, each waiting for the last to finish. `saying` is the id of
 * the item being said, null when quiet. A new saying cuts off the one
 * going, PLAY ALL's run included; leaving the screen stops it.
 */
export function useSayItems(
  items: readonly { id: string; target: string }[],
  pack: PackShell,
) {
  const { target } = pack.meta;
  const speech = useSpeech(target.code, target.voices);
  const [saying, setSaying] = useState<string | null>(null);

  /** Says the item at `i`, then, when `on`, the ones after it. */
  const sayFrom = (i: number, on: boolean) => {
    const item = items.at(i);

    if (!item) {
      setSaying(null);

      return;
    }

    setSaying(item.id);
    speech.say(item.target, () => {
      if (on) {
        sayFrom(i + 1, on);
      } else {
        setSaying(null);
      }
    });
  };
  const stop = useEffectEvent(() => speech.stop());

  useEffect(() => () => stop(), []);

  return {
    saying,
    canSay: speech.canSay,
    sayOne: (id: string) =>
      sayFrom(
        items.findIndex((item) => item.id === id),
        false,
      ),
    sayAll: () => sayFrom(0, true),
  };
}
