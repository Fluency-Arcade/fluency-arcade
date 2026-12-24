import { useEffect, useRef } from "react";

import { pressTooSoon } from "./pressTooSoon";

/**
 * Ignores a press that comes within a double tap's time of `step` (the
 * band or word on screen) appearing. React Native has no click count, as
 * the web's `e.detail > 1`, so a double tap's second press lands on the
 * step the first brought up, in the same place (#1282). The returned
 * `settled(action)` runs `action` only once that time has passed, silently
 * otherwise.
 */
export function useSettledPress(step: unknown) {
  const shownAt = useRef<number | null>(null);

  // When the step reaches the screen, not when it renders.
  useEffect(() => {
    shownAt.current = Date.now();
  }, [step]);

  return (action: () => void) => () => {
    if (!pressTooSoon(shownAt.current, Date.now())) {
      action();
    }
  };
}
