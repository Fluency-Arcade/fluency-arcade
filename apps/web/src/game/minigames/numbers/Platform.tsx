import type {
  Traveller,
  TravellerFace,
} from "@fluency-arcade/core/game/minigames/numbers/ticketOffice";
import type { CSSProperties, ReactNode } from "react";

import styles from "./ticketOffice.module.css";

/**
 * Where the queue stands, nearest the kiosk first, in art pixels from the
 * platform's left edge. On a wide scene it is one row of up to five; on a
 * phone the first two stand in row 1 and up to five more double back along
 * the rope in row 2.
 */
const QUEUE_SPOTS = [
  { x: 134, phoneX: 134, phoneRow: 1 },
  { x: 168, phoneX: 168, phoneRow: 1 },
  { x: 202, phoneX: 146, phoneRow: 2 },
  { x: 236, phoneX: 112, phoneRow: 2 },
  { x: 270, phoneX: 78, phoneRow: 2 },
  { x: 304, phoneX: 44, phoneRow: 2 },
  { x: 338, phoneX: 10, phoneRow: 2 },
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

/**
 * The travellers waiting behind the one at the window: all of `travellers`
 * on a phone, the first `wide` of them on a wider platform. They wait in
 * turns, some tapping a foot, or all of them at rush hour. `steppedUp` is
 * the round they last stepped up one place in, as the front one walked to
 * the window.
 */
export function Queue({
  travellers,
  wide,
  impatient = false,
  steppedUp,
}: {
  travellers: readonly Traveller[];
  wide: number;
  impatient?: boolean;
  steppedUp?: number;
}) {
  return travellers.map((who, i) => {
    const spot = QUEUE_SPOTS[i];

    return (
      <span
        // A spot per place in the queue, mounted afresh each round they step up.
        key={`${String(steppedUp)}-${String(spot.x)}`}
        className={`${styles.queued} ${spot.phoneRow === 2 ? styles.backRow : ""} ${i < wide ? "" : styles.phoneOnly} ${steppedUp === undefined ? "" : styles.stepUp}`}
        style={
          {
            "--x": spot.x,
            "--phone-x": spot.phoneX,
          } as CSSProperties
        }
      >
        <TravellerSprite
          who={who}
          face={impatient || i % 2 === 1 ? "wait" : "stand"}
        />
      </span>
    );
  });
}

/**
 * The platform (round 63, option A final, `Tk63AF*`): the world (the train,
 * the canopy's posts, the departure board), the hanging clock, the kiosk
 * with Stik in it and its shutter when it is down, then the travellers and
 * whatever stands in front. Everything stands on the front row's feet, a
 * line just above the scene's bottom, so the scene fills whatever height it
 * is given and the art is cropped at the right and the top. One art pixel
 * is `--art`.
 */
export function Platform({
  shutter,
  stik,
  people,
  roof = true,
}: {
  shutter: boolean;
  /** Stik behind the kiosk's window. */
  stik: ReactNode;
  /** On the platform: the queue, who is at the window, the bubble, the points. */
  people: ReactNode;
  /** The canopy with its bunting along the scene's top. */
  roof?: boolean;
}) {
  return (
    <>
      <div className={styles.ground}>
        <span className={styles.world} />
        <span className={styles.clock} />
        <span className={styles.kioskBack} />
        <span className={styles.stik}>{stik}</span>
        <span className={styles.kioskFront} />
        {shutter && <span className={styles.shutter} />}
        <span className={styles.rope} />
        {people}
      </div>
      {roof && <span className={styles.roof} />}
    </>
  );
}
