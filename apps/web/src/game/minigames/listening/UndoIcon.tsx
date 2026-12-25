/** UNDO's pixel arrow, curling back (#1305). */
export function UndoIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 12 10"
      className={className}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path
        fill="currentColor"
        d="M0 3h1v2h-1zM1 2h1v4h-1zM2 1h1v6h-1zM3 3h8v2h-8zM10 4h2v5h-2zM5 7h5v2h-5z"
      />
    </svg>
  );
}
