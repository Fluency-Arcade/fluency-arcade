/** A pixel pair of headphones: the mark of a game whose prompts are spoken (#1036), named for screen readers by `label`. */
export function HeadphonesIcon({
  label,
  className,
}: {
  label: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 12 10"
      className={className}
      shapeRendering="crispEdges"
      role="img"
      aria-label={label}
    >
      <path
        fill="currentColor"
        d="M4 0h4v1h-4zM2 1h2v1h-2zM8 1h2v1h-2zM1 2h1v1h-1zM10 2h1v1h-1zM0 3h1v3h-1zM11 3h1v3h-1zM0 6h3v4h-3zM9 6h3v4h-3z"
      />
    </svg>
  );
}
