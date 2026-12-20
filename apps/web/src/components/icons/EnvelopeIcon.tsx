/** The account menu's SEND FEEDBACK row: a pixel envelope, its paper in the accent colour. */
export function EnvelopeIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 7 6"
      className={className}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path
        fill="currentColor"
        d="M0 0h7v1h-7zM0 1h1v4h-1zM6 1h1v4h-1zM0 5h7v1h-7zM1 1h1v1h-1zM5 1h1v1h-1zM2 2h1v1h-1zM4 2h1v1h-1zM3 3h1v1h-1z"
      />
      <path
        fill="var(--accent)"
        d="M2 1h3v1h-3zM1 2h1v3h-1zM3 2h1v1h-1zM5 2h1v3h-1zM2 3h1v2h-1zM4 3h1v2h-1zM3 4h1v1h-1z"
      />
    </svg>
  );
}
