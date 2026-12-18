import {
  CLOCK_ROWS,
  CROSS_ROWS,
  TICK_ROWS,
} from "@fluency-arcade/core/config/pixelArt";

/** A 7 × 7 pixel icon: each run of filled pixels in a row is one rect. */
function Icon({
  rows,
  fill,
  className,
}: {
  rows: readonly string[];
  fill: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 7 7"
      className={className}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* Index keys: the art is fixed. */}
      {rows.flatMap((row, y) =>
        [...row.matchAll(/1+/g)].map((run) => (
          <rect
            key={`${y}-${run.index}`}
            x={run.index}
            y={y}
            width={run[0].length}
            height={1}
            fill={fill}
          />
        )),
      )}
    </svg>
  );
}

/** Beside the accepted answer (round 68: the right pick's badge too). */
export function TickIcon({ className }: { className?: string }) {
  return (
    <Icon rows={TICK_ROWS} fill="var(--player-ink)" className={className} />
  );
}

/** Beside the answer the player gave, struck. */
export function CrossIcon({ className }: { className?: string }) {
  return (
    <Icon rows={CROSS_ROWS} fill="var(--wrong-ink)" className={className} />
  );
}

/** Beside TOO SLOW. */
export function ClockIcon({ className }: { className?: string }) {
  return <Icon rows={CLOCK_ROWS} fill="var(--muted)" className={className} />;
}
