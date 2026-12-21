import type { ScriptTone } from "@fluency-arcade/core/packs/types";

import s from "./script.module.css";

/** Each tone's colour, tone 1 first (round 71's Chinese boards). */
const TONE_CLASS = [s.tone1, s.tone2, s.tone3, s.tone4];

/** A tone's pitch line, drawn in its own colour; `tone` is numbered from 1. */
export function PitchLine({
  tone,
  pitch,
}: {
  tone: number;
  pitch: ScriptTone["pitch"];
}) {
  return (
    <svg
      className={`${s.pitch} ${TONE_CLASS.at(tone - 1) ?? ""}`}
      viewBox="-4 0 108 44"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <polyline
        points={pitch.map((p) => p.join(",")).join(" ")}
        fill="none"
        stroke="currentColor"
        strokeWidth="6"
        strokeLinejoin="round"
        strokeLinecap="square"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
