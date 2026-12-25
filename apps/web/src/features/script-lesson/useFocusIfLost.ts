import { type RefObject, useEffect } from "react";

/**
 * Puts focus on `ref` when the step it belongs to opens with nothing
 * focused: the control that had it is gone, or hidden with the page it was
 * on (Next keeps the page a link was followed from, unseen). So a keyboard
 * player goes on from the next group's PRACTISE or HANGUL DONE's PLAY once
 * a drill ends, lands on a new drill's answer row, not its first answer,
 * and on a word lesson's START after Enter on its topic's tile.
 */
export function useFocusIfLost(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const active = document.activeElement;

    if (
      active == null ||
      active === document.body ||
      active.getClientRects().length === 0
    ) {
      ref.current?.focus({ preventScroll: true });
    }
  }, [ref]);
}
