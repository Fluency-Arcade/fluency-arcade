import type { CSSProperties } from "react";

import { CROSS } from "./ByGame";

import s from "./wordStatsPage.module.css";

/** The games' colours and markers (round 72 v2), in the page's order of games; a fifth game starts again. */
const LOOKS = [
  { colour: s.look0, shape: <circle cx="8" cy="8" r="6" /> },
  { colour: s.look1, shape: <rect x="2" y="2" width="12" height="12" /> },
  { colour: s.look2, shape: <polygon points="8,0.5 15.5,8 8,15.5 0.5,8" /> },
  { colour: s.look3, shape: <polygon points="8,1 15,14 1,14" /> },
];

const lookOf = (look: number) => LOOKS.at(look % LOOKS.length);

/** The class that sets a game's colour (`--game`) for its line, marker and chip. */
export const gameClass = (look: number) => lookOf(look)?.colour ?? "";

/** A game's marker: white on its lines, filled on its chip. */
export function GameMarker({
  look,
  className,
  style,
}: {
  look: number;
  className: string;
  style?: CSSProperties;
}) {
  return (
    <svg
      viewBox="0 0 16 16"
      className={`${className} ${gameClass(look)}`}
      style={style}
      aria-hidden="true"
    >
      {lookOf(look)?.shape}
    </svg>
  );
}

/** A miss: a small pixel ✕, as on the opened row's dot charts. */
export function MissCross() {
  return (
    <svg
      viewBox="0 0 5 5"
      shapeRendering="crispEdges"
      className={s.cross}
      aria-hidden="true"
    >
      <path fill="currentColor" d={CROSS} />
    </svg>
  );
}
