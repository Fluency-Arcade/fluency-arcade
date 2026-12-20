import { type RefObject, useEffect } from "react";

/**
 * Puts focus on `ref` when the step it belongs to opens with nothing
 * focused: the drill's answer row, which had it, is gone. So a keyboard
 * player goes on from the next group's PRACTISE or HANGUL DONE's PLAY, as
 * `useChoiceKeys` puts a live round's first answer in focus.
 */
export function useFocusIfLost(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (document.activeElement === document.body) {
      ref.current?.focus({ preventScroll: true });
    }
  }, [ref]);
}
