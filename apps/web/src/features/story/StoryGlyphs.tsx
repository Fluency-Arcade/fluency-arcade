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

const CHEVRONS = {
  next: "M0 0h1v1h-1zM1 1h1v1h-1zM2 2h1v1h-1zM3 3h1v1h-1zM2 4h1v1h-1zM1 5h1v1h-1zM0 6h1v1h-1z",
  previous:
    "M3 0h1v1h-1zM2 1h1v1h-1zM1 2h1v1h-1zM0 3h1v1h-1zM1 4h1v1h-1zM2 5h1v1h-1zM3 6h1v1h-1z",
};

/** The arrow on NEXT, PREVIOUS and the like, in the text colour. */
export function ArrowIcon({ to }: { to: keyof typeof CHEVRONS }) {
  return (
    <svg
      viewBox="0 0 4 7"
      className={s.arrow}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path fill="currentColor" d={CHEVRONS[to]} />
    </svg>
  );
}

/** PAUSE's two bars while playing; PLAY's triangle once paused. */
export function PauseGlyph({ playing }: { playing: boolean }) {
  return (
    <svg
      viewBox="0 0 6 7"
      className={s.pauseGlyph}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path
        fill="currentColor"
        d={
          playing
            ? "M0 0h2v7h-2zM4 0h2v7h-2z"
            : "M0 0h1v7h-1zM1 1h1v5h-1zM2 2h1v3h-1zM3 3h1v1h-1z"
        }
      />
    </svg>
  );
}
