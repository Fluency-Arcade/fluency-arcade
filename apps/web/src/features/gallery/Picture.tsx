import type {
  CellState,
  PaintedCell,
} from "@fluency-arcade/core/features/gallery/paintedCells";
import {
  PAINT,
  PICTURE_SIZE,
} from "@fluency-arcade/core/features/gallery/pictures";

import g from "./gallery.module.css";

/** How long the pixels new since the last visit take to draw in, one per step. */
const DRAW_MS = 1200;

type Place = Pick<PaintedCell, "x" | "y">;

const square = ({ x, y }: Place) => `M${String(x)} ${String(y)}h1v1h-1z`;

/** A sketched pixel's darker edge: an eighth of a pixel along its right and its bottom. */
const edge = ({ x, y }: Place) =>
  `M${String(x + 0.875)} ${String(y)}h.125v1h-1v-.125h.875z`;

const shape = (cells: readonly Place[], of: (cell: Place) => string) =>
  cells.map(of).join("");

/** The faint dot in the middle of every cell of the blank canvas. */
const DOTS = Array.from(
  { length: PICTURE_SIZE * PICTURE_SIZE },
  (_, i) =>
    `M${String((i % PICTURE_SIZE) + 0.4375)} ${String(Math.floor(i / PICTURE_SIZE) + 0.4375)}h.125v.125h-.125z`,
).join("");

function Pencil({ cells }: { cells: readonly Place[] }) {
  return (
    <>
      <path className={g.pencil} d={shape(cells, square)} />
      <path className={g.pencilEdge} d={shape(cells, edge)} />
    </>
  );
}

/**
 * A topic's picture (#1292) as one SVG, a unit a pixel: the blank canvas
 * with its dots, the sketched pixels in pencil over it and the painted ones
 * in their colours. A pixel new since the last visit (`newAt`) shows as it
 * was then until its step, and they arrive one at a time; with reduced
 * motion all are there at once. No cells is the blank canvas.
 */
export function Picture({ cells }: { cells: readonly PaintedCell[] }) {
  const stillAs = (state: CellState) =>
    cells.filter(
      (cell) => (cell.newAt === null ? cell.state : cell.was) === state,
    );
  const painted = stillAs("painted");
  const fresh = cells.filter((cell) => cell.newAt !== null);

  return (
    <svg
      viewBox={`0 0 ${String(PICTURE_SIZE)} ${String(PICTURE_SIZE)}`}
      className={g.picture}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path className={g.dot} d={DOTS} />
      <Pencil cells={stillAs("sketched")} />
      {[...new Set(painted.map((cell) => cell.colour))].map((colour) => (
        <path
          key={colour}
          fill={PAINT[colour]}
          d={shape(
            painted.filter((cell) => cell.colour === colour),
            square,
          )}
        />
      ))}
      {fresh.map((cell) => (
        <g
          key={`${String(cell.x)},${String(cell.y)}`}
          className={g.fresh}
          style={{
            animationDelay: `${String(Math.round(((cell.newAt ?? 0) * DRAW_MS) / fresh.length))}ms`,
          }}
        >
          {cell.state === "painted" ? (
            <path fill={PAINT[cell.colour]} d={square(cell)} />
          ) : (
            <Pencil cells={[cell]} />
          )}
        </g>
      ))}
    </svg>
  );
}
