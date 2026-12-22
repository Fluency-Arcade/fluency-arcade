import type { ScriptTone } from "@fluency-arcade/core/packs/types";

/** The web's pitch line: its points in a box from -4 to 104 wide and 44 tall, stretched to fit, drawn 6 wide with square ends (`PitchLine.tsx`). */
const BOX = { left: -4, width: 108, height: 44 };

export const PITCH_STROKE = 6;

/** One straight part of a pitch line: its middle, its length with the square ends, and its angle in radians. */
export interface PitchStroke {
  x: number;
  y: number;
  length: number;
  angle: number;
}

/**
 * A tone's pitch line as strokes to draw as Views in a `width` × `height`
 * box (#1053): the points stretched with the box, as the web's svg with
 * `preserveAspectRatio="none"`, the stroke keeping its width.
 */
export function pitchStrokes(
  pitch: ScriptTone["pitch"],
  width: number,
  height: number,
): PitchStroke[] {
  const points = pitch.map(([x, y]) => [
    ((x - BOX.left) * width) / BOX.width,
    (y * height) / BOX.height,
  ]);

  return points.slice(1).map(([x2 = 0, y2 = 0], i) => {
    const [x1 = 0, y1 = 0] = points.at(i) ?? [];

    return {
      x: (x1 + x2) / 2,
      y: (y1 + y2) / 2,
      length: Math.hypot(x2 - x1, y2 - y1) + PITCH_STROKE,
      angle: Math.atan2(y2 - y1, x2 - x1),
    };
  });
}
