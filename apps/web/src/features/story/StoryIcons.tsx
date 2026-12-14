import type { SCENE_ICONS } from "@fluency-arcade/core/packs/schema";

/** Each scene icon (round 57, St57BKit) on a 7 × 7 grid: its shape, and its detail in the second colour. */
const SCENE_PATHS: Record<(typeof SCENE_ICONS)[number], [string, string]> = {
  cup: [
    "M0 1h5v5h-5zM5 2h2v1h-2zM6 3h1v1h-1zM5 4h2v1h-2zM1 6h3v1h-3z",
    "M1 2h3v1h-3z",
  ],
  train: ["M1 0h5v5h-5zM0 5h7v1h-7zM1 6h1v1h-1zM5 6h1v1h-1z", "M2 1h3v2h-3z"],
  apple: [
    "M1 2h5v1h-5zM0 3h7v3h-7zM1 6h2v1h-2zM4 6h2v1h-2z",
    "M3 0h1v2h-1zM4 0h2v1h-2z",
  ],
  bus: ["M0 0h7v5h-7zM0 5h7v1h-7zM1 6h1v1h-1zM5 6h1v1h-1z", "M1 1h5v2h-5z"],
  bowl: [
    "M0 3h7v1h-7zM1 4h5v1h-5zM2 5h3v1h-3zM1 6h5v1h-5z",
    "M1 0h1v2h-1zM3 0h1v2h-1zM5 0h1v2h-1z",
  ],
};

/** A scene's pixel icon: its shape in `currentColor`, its detail in the board colour. */
export function SceneIcon({
  icon,
  className,
}: {
  icon: (typeof SCENE_ICONS)[number];
  className?: string;
}) {
  const [shape, detail] = SCENE_PATHS[icon];

  return (
    <svg
      viewBox="0 0 7 7"
      className={className}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path fill="currentColor" d={shape} />
      <path fill="var(--board)" d={detail} />
    </svg>
  );
}

/** STORY's speech bubble, its three dots in the card's ink. */
export function StoryIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 7 7"
      className={className}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path fill="currentColor" d="M0 0h7v5h-7zM1 5h2v1h-2zM1 6h1v1h-1z" />
      <path fill="var(--ink)" d="M1 2h1v1h-1zM3 2h1v1h-1zM5 2h1v1h-1z" />
    </svg>
  );
}
