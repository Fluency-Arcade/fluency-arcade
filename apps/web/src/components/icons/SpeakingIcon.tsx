/** The account menu's I SPEAK row: a pixel head in profile, speaking. */
export function SpeakingIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 8 7"
      className={className}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path
        fill="currentColor"
        d="M1 0h3v1h-3zM0 1h5v2h-5zM0 3h4v1h-4zM0 4h5v1h-5zM1 5h4v1h-4zM1 6h2v1h-2z"
      />
      <path
        fill="var(--accent)"
        d="M7 1h1v1h-1zM6 2h1v1h-1zM6 4h1v1h-1zM7 5h1v1h-1z"
      />
    </svg>
  );
}
