import styles from "./dailyDone.module.css";

/**
 * One of DAILY DONE's scoreboard tiles (round 69, Dd69FinalDesk): a teal
 * tile with a pixel tick for an item right, a red one with a cross for a
 * miss. Drawn for its look only; the count beside it is what's read.
 */
export function DailyTile({
  right,
  className = "",
}: {
  right: boolean;
  className?: string;
}) {
  return (
    <span
      className={`${styles.tile} ${right ? styles.tileRight : styles.tileMissed} ${className}`}
      aria-hidden="true"
    >
      {right ? (
        <svg viewBox="0 0 8 8" shapeRendering="crispEdges">
          <path
            fill="currentColor"
            d="M6 1h2v1h-2zM5 2h2v1h-2zM4 3h2v1h-2zM0 3h2v1h-2zM1 4h2v1h-2zM3 4h2v1h-2zM2 5h2v1h-2z"
          />
        </svg>
      ) : (
        <svg viewBox="0 0 7 7" shapeRendering="crispEdges">
          <path
            fill="currentColor"
            d="M0 0h2v1h-2zM5 0h2v1h-2zM1 1h2v1h-2zM4 1h2v1h-2zM2 2h3v1h-3zM3 3h1v1h-1zM2 4h3v1h-3zM1 5h2v1h-2zM4 5h2v1h-2zM0 6h2v1h-2zM5 6h2v1h-2z"
          />
        </svg>
      )}
    </span>
  );
}
