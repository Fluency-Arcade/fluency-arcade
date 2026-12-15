import type { CSSProperties } from "react";

import d from "./danceOff.module.css";

/** A frame or a loop on a sheet: its first frame, how many frames loop, and one loop's length (ms). */
export interface Pose {
  frame: number;
  frames?: number;
  ms?: number;
}

/** A place in the scene, in art pixels of its 384 x 120 picture: the sprite's top left. */
export const at = (x: number, y: number) =>
  ({ "--x": x, "--y": y }) as CSSProperties;

/**
 * One sprite from a Dance-off sheet (`sheet`: its class, which sets the
 * sheet and the frame size) at (x, y) in the scene, showing a pose. The
 * scene is decoration: what happens is said in text under it.
 */
export function DanceSprite({
  sheet,
  x,
  y,
  pose,
  vars,
}: {
  sheet: string;
  x: number;
  y: number;
  pose: Pose;
  /** More custom properties for the sheet's class (a pip's place on the lane). */
  vars?: CSSProperties;
}) {
  const { frame, frames = 1, ms = 0 } = pose;
  const style = {
    ...at(x, y),
    ...vars,
    "--f": frame,
    "--n": frames,
    "--ms": `${ms}ms`,
  } as CSSProperties;

  return (
    <span
      className={`${d.at} ${sheet} ${frames > 1 ? d.looping : ""}`}
      style={style}
      aria-hidden="true"
    />
  );
}
