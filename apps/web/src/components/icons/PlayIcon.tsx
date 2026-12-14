/** The pixel ▶ in front of a button that starts something (START QUIZ, board Dl60A*). */
export function PlayIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 4 7"
      className={className}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path
        fill="currentColor"
        d="M0 0h1v7h-1zM1 1h1v5h-1zM2 2h1v3h-1zM3 3h1v1h-1z"
      />
    </svg>
  );
}
