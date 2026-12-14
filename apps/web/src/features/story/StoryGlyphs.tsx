import { TICK_ROWS } from "@fluency-arcade/core/config/pixelArt";

import s from "./story.module.css";

/** A tick in the text colour: a cleared scene's chip, a step opened. */
export function CheckIcon() {
  return (
    <svg
      viewBox="0 0 7 7"
      className={s.glyph}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* Index keys: the art is fixed. */}
      {TICK_ROWS.flatMap((row, y) =>
        [...row.matchAll(/1+/g)].map((run) => (
          <rect
            key={`${y}-${run.index}`}
            x={run.index}
            y={y}
            width={run[0].length}
            height={1}
            fill="currentColor"
          />
        )),
      )}
    </svg>
  );
}

/** The padlock on a guest's locked scene, in the text colour. */
export function LockIcon() {
  return (
    <svg
      viewBox="0 0 5 6"
      className={s.glyph}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path
        fill="currentColor"
        d="M1 0h3v1h-3zM0 1h1v2h-1zM4 1h1v2h-1zM0 3h5v3h-5z"
      />
    </svg>
  );
}
