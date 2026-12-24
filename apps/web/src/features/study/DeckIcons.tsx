import s from "./study.module.css";

/** WORDBOOK's pixel chevron. */
export function ChevronIcon() {
  return (
    <svg
      width="6"
      height="10"
      viewBox="0 0 4 7"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path
        fill="currentColor"
        d="M0 0h1v1h-1zM1 1h1v1h-1zM2 2h1v1h-1zM3 3h1v1h-1zM2 4h1v1h-1zM1 5h1v1h-1zM0 6h1v1h-1z"
      />
    </svg>
  );
}

/** The play triangle on a story mode scene card's PLAY (board St58A*) and the study screen's START. */
export function PlayIcon() {
  return (
    <svg
      className={s.playIcon}
      viewBox="0 0 4 7"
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

/** A card stack with a down arrow, on the Anki export: a deck to download. */
export function AnkiDeckIcon() {
  return (
    <svg viewBox="0 0 11 11" shapeRendering="crispEdges" aria-hidden="true">
      <path fill="var(--muted)" d="M3 0h8v1h-8zM10 1h1v7h-1z" />
      <path
        fill="currentColor"
        d="M0 2h9v1h-9zM0 3h1v7h-1zM8 3h1v7h-1zM0 10h9v1h-9zM4 4h1v4h-1zM2 6h1v1h-1zM6 6h1v1h-1zM3 7h1v1h-1zM5 7h1v1h-1z"
      />
    </svg>
  );
}

/** The study hub's STUDY card: a stack of flashcards, the front card's face in the accent colour, on the Wordbook book's 7 × 6 grid. */
export function CardStackIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 7 6"
      className={className}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path
        fill="currentColor"
        d="M2 0h5v1h-5zM2 1h1v1h-1zM6 1h1v3h-1zM5 4h2v1h-2zM0 2h5v1h-5zM0 3h1v2h-1zM4 3h1v2h-1zM0 5h5v1h-5z"
      />
      <path fill="var(--accent)" d="M1 3h3v2h-3z" />
    </svg>
  );
}

/** The study hub's GALLERY card (#1292): a small gold frame around four pixels of colour on a canvas, on the other cards' 7 × 6 grid. */
export function FramedPictureIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 7 6"
      className={className}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path fill="var(--accent)" d="M0 0h6v6h-6z" />
      <path fill="var(--board)" d="M1 1h4v4h-4z" />
      <path fill="var(--rival)" d="M2 2h1v1h-1z" />
      <path fill="var(--player)" d="M3 2h1v1h-1z" />
      <path fill="#9fdcf5" d="M2 3h1v1h-1z" />
      <path fill="#4caf6d" d="M3 3h1v1h-1z" />
    </svg>
  );
}
