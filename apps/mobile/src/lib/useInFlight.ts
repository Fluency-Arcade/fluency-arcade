import { useRef, useState } from "react";

/**
 * One request at a time for the controls that start it. `start` refuses
 * while one is in flight, through a ref set at once: React Native can hand
 * over a double tap's second press before the re-render that disables the
 * button, so `busy` alone would let both through. `busy` is what's running
 * (null when nothing is), for the buttons' `disabled` and labels; `stop`
 * frees them once the request is answered.
 */
export function useInFlight<T>() {
  const inFlight = useRef(false);
  const [busy, setBusy] = useState<T | null>(null);

  /** Marks `what` as running; false, doing nothing, while another still is. */
  const start = (what: T) => {
    if (inFlight.current) {
      return false;
    }

    inFlight.current = true;
    setBusy(what);

    return true;
  };

  const stop = () => {
    inFlight.current = false;
    setBusy(null);
  };

  return { busy, start, stop };
}
