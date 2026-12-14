import type { MinigameId } from "@fluency-arcade/core/game/minigames/shared/ids";
import type { CSSProperties } from "react";

/**
 * A minigame card's pixel icon (round 37, VsPickD): a viewBox in icon
 * pixels, the main shape, and a second shape in the accent colour (or, with
 * `hole`, cut out in the card's colour).
 */
/** The games whose cards stand in the MINIGAMES door's window; no other card shows an icon. */
type IconGame = Extract<MinigameId, "typing-race" | "listening">;

const ICONS: Record<
  IconGame,
  { w: number; h: number; d: string; d2: string; hole?: true }
> = {
  // Lines of text, the caret after the one being typed.
  "typing-race": {
    w: 8,
    h: 7,
    d: "M0 0h8v1h-8zM0 3h4v1h-4zM0 6h8v1h-8z",
    d2: "M5 2h1v3h-1z",
  },
  listening: {
    w: 8,
    h: 7,
    d: "M0 2h2v3h-2zM2 1h1v5h-1zM3 0h1v7h-1z",
    d2: "M5 2h1v3h-1zM6 0h1v1h-1zM7 1h1v5h-1zM6 6h1v1h-1z",
  },
};

/** A game card's icon; sized by `--icon-px` (one icon pixel) from the card's CSS, coloured by `currentColor`, `--icon-accent` and `--icon-hole`. */
export function GameIcon({
  pick,
  className,
}: {
  pick: IconGame;
  className?: string;
}) {
  const { w, h, d, d2, hole } = ICONS[pick];

  return (
    <svg
      className={className}
      style={{ "--w": w, "--h": h } as CSSProperties}
      viewBox={`0 0 ${String(w)} ${String(h)}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path fill="currentColor" d={d} />
      {d2 && (
        <path fill={hole ? "var(--icon-hole)" : "var(--icon-accent)"} d={d2} />
      )}
    </svg>
  );
}
