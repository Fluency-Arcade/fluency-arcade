import {
  type CoachPhase,
  firstPhase,
  phaseStep,
} from "@fluency-arcade/core/features/coach/coachPhase";
import { useEffect, useRef, useState } from "react";

import { useReduceMotion } from "@/lib/useReduceMotion";

/**
 * Plays the coach's arrival for the tip with this key (null while it loads)
 * and `chars` characters, as the web's `useCoachPhase`: the dots, the bubble
 * opening, the tip typing in. `skip` shows the whole message at once. With
 * Reduce Motion the dots keep their minimum time, then the whole tip shows.
 * The dots are up from the mount, so a tip there at once still waits their
 * minimum time, as the web's game over does while its reads load.
 */
export function useCoachPhase(
  key: string | null,
  chars: number,
): { phase: CoachPhase; skip: () => void } {
  const reduceMotion = useReduceMotion();
  const [state, setState] = useState<{ key: string | null; phase: CoachPhase }>(
    () => ({ key, phase: firstPhase(key) }),
  );
  const [mountedAt] = useState(() => Date.now());
  const dotsSince = useRef(mountedAt);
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
      still: reduceMotion,
      chars,
      dotsMs: Date.now() - dotsSince.current,
    });
    const id = setTimeout(() => {
      setState((s) => (s.key === key ? { key, phase: next } : s));
    }, wait);

    return () => {
      clearTimeout(id);
    };
  }, [key, phase, chars, reduceMotion]);

  return {
    phase,
    skip: () => {
      setState({ key, phase: key ? "done" : "dots" });
    },
  };
}
