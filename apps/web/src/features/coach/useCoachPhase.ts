import {
  type CoachPhase,
  firstPhase,
  phaseStep,
} from "@fluency-arcade/core/features/coach/coachPhase";
import { useEffect, useRef, useState } from "react";

const reducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Plays the coach's arrival for the tip with this `tipKey` (null while it
 * loads) and `chars` characters; `skip` shows the whole message at once. It
 * plays on every mount, so on every real load of its screen; a tip that is
 * there from the first render holds at the dots until hydration, then opens
 * without waiting for the dots' minimum time. A screen the router restores
 * from its client cache keeps its state, so a tip already `done` stays done.
 */
export function useCoachPhase(
  key: string | null,
  chars: number,
): { phase: CoachPhase; skip: () => void } {
  const [state, setState] = useState<{ key: string | null; phase: CoachPhase }>(
    () => ({ key, phase: firstPhase(key) }),
  );
  // When the dots went up for a load; null while there was none.
  const dotsSince = useRef<number | null>(null);
  // A new tip (or loading again) restarts the arrival.
  const current: typeof state =
    state.key === key ? state : { key, phase: firstPhase(key) };

  if (current !== state) {
    setState(current);
  }

  const { phase } = current;

  useEffect(() => {
    if (!key) {
      dotsSince.current = Date.now();

      return;
    }

    // Nothing to time: a loading coach (dots, no key) or a finished one.
    if (phase === "dots" || phase === "done") {
      return;
    }

    const [next, wait] = phaseStep(phase, {
      still: reducedMotion(),
      chars,
      dotsMs:
        dotsSince.current === null ? null : Date.now() - dotsSince.current,
    });
    const id = window.setTimeout(
      () => setState((s) => (s.key === key ? { key, phase: next } : s)),
      wait,
    );

    return () => window.clearTimeout(id);
  }, [key, phase, chars]);

  return {
    phase,
    skip: () => setState({ key, phase: key ? "done" : "dots" }),
  };
}
