import type {
  Traveller,
  TravellerFace,
} from "@fluency-arcade/core/game/minigames/numbers/ticketOffice";
import type { ReactNode } from "react";

import styles from "./ticketOffice.module.css";

/** Where the queue stands on the platform, nearest first (art pixels of the scene). */
const QUEUE_SPOTS = [
  { x: 198, y: 40 },
  { x: 220, y: 40 },
  { x: 190, y: 36 },
  { x: 226, y: 36 },
  { x: 208, y: 34 },
] as const;

/** A traveller's sprite: who they are and their face. */
export function TravellerSprite({
  who,
  face,
  className = "",
}: {
  who: Traveller;
  face: TravellerFace | "walk";
  className?: string;
}) {
  return (
    <span
      className={`${styles.sprite} ${styles[who]} ${styles[face]} ${className}`}
    />
  );
}

/** The travellers waiting behind the one at the hatch, the farthest drawn first. */
export function Queue({ travellers }: { travellers: readonly Traveller[] }) {
  return QUEUE_SPOTS.slice(0, travellers.length)
    .map((spot, i) => ({ spot, who: travellers[i] }))
    .reverse()
    .map(({ spot, who }) => (
      <span
        key={`${String(spot.x)}-${String(spot.y)}`}
        className={styles.queued}
        style={{
          left: `calc(${String(spot.x)} * var(--art))`,
          top: `calc(${String(spot.y)} * var(--art))`,
        }}
      >
        <TravellerSprite who={who} face="stand" />
      </span>
    ));
}

/**
 * The ticket office seen from inside (round 63, option B): the platform and
 * its queue through the window, the office over them, the shutter when it is
 * down, then Stik and whatever sits in front. One art pixel is `--art`.
 */
export function OfficeWorld({
  platform,
  shutter,
  front,
  className = "",
}: {
  /** The travellers outside the window: the queue and who is at the hatch. */
  platform: ReactNode;
  shutter: boolean;
  /** In front of the office: Stik, the speech bubble, the points. */
  front: ReactNode;
  className?: string;
}) {
  return (
    <div className={`${styles.world} ${className}`}>
      <span className={`${styles.layer} ${styles.outside}`} />
      {platform}
      <span className={`${styles.layer} ${styles.inside}`} />
      <span className={`${styles.layer} ${styles.glass}`} />
      {shutter && <span className={styles.shutter} />}
      {front}
    </div>
  );
}
