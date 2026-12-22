import type { ScriptTone } from "@fluency-arcade/core/packs/types";

/** The web's pitch line: its points in a box from -4 to 104 wide and 44 tall, stretched to fit, drawn 6 wide with square ends and round bends (`PitchLine.tsx`). */
const BOX = { left: -4, width: 108, height: 44 };

export const PITCH_STROKE = 6;

/** A point of the line in the box. */
interface PitchPoint {
  x: number;
  y: number;
}

/** One straight part of a pitch line: its middle, its length, and its angle in radians. */
interface PitchStroke extends PitchPoint {
  length: number;
  angle: number;
}

/** The line's points stretched with a `width` × `height` box, as the web's svg with `preserveAspectRatio="none"`. */
const placed = (
  pitch: ScriptTone["pitch"],
  width: number,
  height: number,
): PitchPoint[] =>
  pitch.map(([x, y]) => ({
    x: ((x - BOX.left) * width) / BOX.width,
    y: (y * height) / BOX.height,
  }));

/**
 * A tone's pitch line as strokes to draw as Views in a `width` × `height`
 * box (#1053), the stroke keeping its width: the line's two ends reach half
 * a stroke past their points (square ends), its bends don't (`pitchJoints`
 * rounds them).
 */
export function pitchStrokes(
  pitch: ScriptTone["pitch"],
  width: number,
  height: number,
): PitchStroke[] {
  const points = placed(pitch, width, height);
  const last = points.length - 2;

  return points.slice(1).flatMap((to, i) => {
    const from = points.at(i);

    if (!from) {
      return [];
    }

    const angle = Math.atan2(to.y - from.y, to.x - from.x);
    const before = i === 0 ? PITCH_STROKE / 2 : 0;
    const after = i === last ? PITCH_STROKE / 2 : 0;
    // The middle moves half the difference between the two ends' reach.
    const shift = (after - before) / 2;

    return [
      {
        x: (from.x + to.x) / 2 + shift * Math.cos(angle),
        y: (from.y + to.y) / 2 + shift * Math.sin(angle),
        length: Math.hypot(to.x - from.x, to.y - from.y) + before + after,
        angle,
      },
    ];
  });
}

/** The line's bends, where its strokes meet, drawn as round dots a stroke wide (the web's round joins). */
export const pitchJoints = (
  pitch: ScriptTone["pitch"],
  width: number,
  height: number,
): PitchPoint[] => placed(pitch, width, height).slice(1, -1);
