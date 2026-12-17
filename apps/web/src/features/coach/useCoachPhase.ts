import { COACH } from "@fluency-arcade/core/config/game";
import { useEffect, useRef, useState } from "react";

/**
 * Where the coach bubble is in its chat-style arrival: `dots` while the tip
 * loads, `hold` once it is there but the dots haven't been up long enough,
 * `open` while the bubble grows, `typing` while the tip types in and the
 * button fades up, `done` once the whole message shows.
 */
export type CoachPhase = "dots" | "hold" | "open" | "typing" | "done";

/** How long the tip takes to type in: a fixed rate per character, capped for a long tip. */
export const charMs = (chars: number) =>
  Math.min(COACH.charMs, COACH.typeMaxMs / Math.max(1, chars));

/**
 * Where an arrival starts: the dots while the tip loads, else `hold`, which
 * still shows the dots. A tip there on the first render starts at `hold` too,
 * so the server HTML keeps the dots until hydration and the bubble opens once.
 */
export const firstPhase = (key: string | null): CoachPhase =>
  key ? "hold" : "dots";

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
  const dotsSince = useRef(0);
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

    const still = reducedMotion();
    const steps: Record<
      Exclude<CoachPhase, "dots" | "done">,
      [CoachPhase, number]
    > = {
      hold: [
        still ? "done" : "open",
        COACH.dotsMinMs - (Date.now() - dotsSince.current),
      ],
      open: [still ? "done" : "typing", still ? 0 : COACH.openMs],
      typing: [
        "done",
        chars * charMs(chars) + COACH.buttonDelayMs + COACH.buttonMs,
      ],
    };
    const [next, wait] = steps[phase];
    const id = window.setTimeout(
      () => setState((s) => (s.key === key ? { key, phase: next } : s)),
      Math.max(0, wait),
    );

    return () => window.clearTimeout(id);
  }, [key, phase, chars]);

  return {
    phase,
    skip: () => setState({ key, phase: key ? "done" : "dots" }),
  };
}
