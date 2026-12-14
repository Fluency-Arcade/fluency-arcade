import l from "./lines.module.css";

/** A line's square: said or played already, the one now, or still to come. */
export type LineSquare = "heard" | "right" | "missed" | "now" | "toCome";

const SQUARE_CLASS: Record<LineSquare, string | undefined> = {
  heard: l.heard,
  right: l.right,
  missed: l.missed,
  now: l.now,
  toCome: undefined,
};

/** One square per line of the scene (boards St57BListen, St57BEasy, St57BOver). */
export function LineSquares({
  states,
  label,
  className = "",
}: {
  states: LineSquare[];
  label: string;
  className?: string;
}) {
  return (
    <span role="img" aria-label={label} className={`${l.squares} ${className}`}>
      {states.map((state, i) => (
        // Fixed while shown: one square per line of the scene.
        <span key={i} className={SQUARE_CLASS[state]} />
      ))}
    </span>
  );
}
