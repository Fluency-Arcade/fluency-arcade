import { type RefObject, useEffect } from "react";

/**
 * Puts focus on `ref` when the step it belongs to opens with nothing
 * focused: the control that had it is gone. So a keyboard player goes on
 * from the next group's PRACTISE or HANGUL DONE's PLAY once a drill ends,
 * and lands on a new drill's answer row, not its first answer.
 */
export function useFocusIfLost(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (document.activeElement === document.body) {
      ref.current?.focus({ preventScroll: true });
    }
  }, [ref]);
}
