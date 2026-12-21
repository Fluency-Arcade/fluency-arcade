/**
 * Dance-off's floor in the app (#1118), as the web's `DanceScene` and
 * `DanceLane` draw it (round 62, option A, boards Dn62F*Phone): where
 * things stand, in art pixels of the 384 × 120 picture, Stik's and Boom's
 * poses, and the lane's steps over the round's fuse. Plain values with no
 * React.
 */
import { DANCE_OFF } from "@fluency-arcade/core/config/game";
import type { DuelState } from "@fluency-arcade/core/game/duel";
import type { Outcome } from "@fluency-arcade/core/game/types";

import { ART } from "../../../lib/pixelSteps.ts";

/** A frame or a loop on a sheet: its first frame, how many frames loop, and one loop's length (ms). */
export interface Pose {
  frame: number;
  frames?: number;
  ms?: number;
}

/** The picture, and each sheet's frame (art pixels). */
export const PICTURE = { width: 384, height: 120 } as const;
export const STIK = { x: 112, y: 59, width: 40, height: 44, frames: 12 };
export const BOOM = { x: 244, y: 62, width: 32, height: 40, frames: 6 };
export const BEAT = { width: 12, height: 12, frames: 10 } as const;

/** The first pip, by Boom; each next one is `PIP_STEP` closer to Stik. */
export const FIRST_PIP = { x: 228, y: 40 } as const;
const PIP_STEP = 10;

/** The note: over the pip it is on, and where it lands by Stik on a miss. */
export const NOTE_LIFT = 12;
export const NOTE_MISSED = { x: 150, y: 48 } as const;

/** The picture's rows a round always shows, from the bouncing note's top down: a short floor crops the tiles first, never the lane. */
export const SHOWN_FROM = FIRST_PIP.y - NOTE_LIFT - 2;

/** The beats sheet's frames: a pip off, lit and hit, the note, the burst of sparks and a warning pip. */
export const BEATS = { off: 0, lit: 1, hit: 2, note: 3, burst: 8, warn: 9 };

/** Stik's dance moves on a right answer, one after another: the sheet's first frame of each two-frame move. */
const MOVES = [4, 2, 6, 8] as const;

/** On the ready screen and in the countdown both stand still. */
const READY: Pose = { frame: 0 };

type Floor = Pick<DuelState, "phase" | "outcome" | "rounds">;

/** Stik: on the beat in a round, a dance move on a right answer, a slip on a miss, arms up at game over. */
export function stikPose(
  { phase, outcome, rounds }: Floor,
  beatMs: number,
): Pose {
  if (phase === "gameOver") {
    return { frame: 2, frames: 2, ms: 500 };
  }

  if (phase === "resolving" && outcome) {
    if (outcome.loser === "you") {
      return { frame: 10, frames: 2, ms: 300 };
    }

    return outcome.stageCleared
      ? { frame: 8, frames: 2, ms: 360 }
      : { frame: MOVES[rounds.length % MOVES.length], frames: 2, ms: 320 };
  }

  return phase === "playing" ? { frame: 0, frames: 2, ms: 2 * beatMs } : READY;
}

/** Boom: calls while the word is said, bobs on the beat, smiles at a right answer and game over, frowns at a miss. */
export function boomPose(
  { phase, outcome }: Floor,
  calling: boolean,
  beatMs: number,
): Pose {
  if (phase === "gameOver") {
    return { frame: 4 };
  }

  if (phase === "resolving" && outcome) {
    return { frame: outcome.loser === "you" ? 5 : 4 };
  }

  if (phase !== "playing") {
    return READY;
  }

  return calling
    ? { frame: 2, frames: 2, ms: beatMs }
    : { frame: 0, frames: 2, ms: 2 * beatMs };
}

/** The note's place on each of its hops (art pixels from the first pip): a pip closer to Stik every two beats. */
export const noteSteps = (): number[] =>
  Array.from(
    { length: DANCE_OFF.lanePips },
    (_, hop) => pipX(hop) - FIRST_PIP.x,
  );

/** Whether pip `i` is lit on each hop: from when the note lands on it. */
export const pipLitSteps = (i: number): number[] =>
  Array.from({ length: DANCE_OFF.lanePips }, (_, hop) => (hop >= i ? 1 : 0));

/** The lane's pips once the round is answered (`loser`): teal when right, left lit on a miss, off while it runs. */
export function laneFrame(loser: Outcome["loser"] | undefined): number {
  if (loser === "rival") {
    return BEATS.hit;
  }

  return loser ? BEATS.lit : BEATS.off;
}

/** Pip `i`'s place along the lane. */
export const pipX = (i: number) => FIRST_PIP.x - i * PIP_STEP;

/** Points from art pixels: the floor is drawn at the app's art size, as the web's is on a phone. */
export const pt = (art: number) => art * ART;
