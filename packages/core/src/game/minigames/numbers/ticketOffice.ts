/**
 * Ticket office's view rules (#826): Numbers played at a station ticket
 * window. Which traveller comes to the hatch, who waits behind them and how
 * they look are view only; the rounds, scoring and stages are Numbers'.
 */
import { FUSE_SEGMENTS, FUSE_TICK_FROM } from "../../../config/game.ts";
import { seededRandom } from "../../../lib/random.ts";
import type { Difficulty, Outcome, Phase } from "../../types.ts";

/** The six travellers who come to the hatch: a cat, a commuter and a frog kid, each in two colours. */
export const TRAVELLERS = [
  "cat",
  "commuter",
  "frog",
  "greyCat",
  "pinkCommuter",
  "purpleFrog",
] as const;

export type Traveller = (typeof TRAVELLERS)[number];

/**
 * Who comes to the hatch for round `roundNo` (from 0) of the duel started at
 * `seed`: at random, never the one just served, and the same on every render.
 */
export function travellerAt(seed: number, roundNo: number): Traveller {
  const random = seededRandom(`ticket-office:${String(seed)}`);
  let at = Math.floor(random() * TRAVELLERS.length);

  // Each next traveller is one of the others.
  for (let n = 0; n < roundNo; n++) {
    at =
      (at + 1 + Math.floor(random() * (TRAVELLERS.length - 1))) %
      TRAVELLERS.length;
  }

  return TRAVELLERS[at];
}

/**
 * How many wait behind the traveller at stage 1, and how many each rush hour
 * adds, up to the most the platform holds: one row on a wide platform; on a
 * phone's deeper one a second row doubles back along a rope.
 */
const QUEUES = {
  wide: { first: 2, perStage: 2, most: 5 },
  phone: { first: 3, perStage: 4, most: 7 },
} as const;

/** How many wait behind the traveller at the hatch at `stage` on a `platform`. */
export function queueLength(
  stage: number,
  platform: keyof typeof QUEUES,
): number {
  const { first, perStage, most } = QUEUES[platform];

  return Math.min(first + perStage * (stage - 1), most);
}

/**
 * Who waits behind the traveller at the hatch in round `roundNo`: the next
 * `length` to come up, in order.
 */
export function queueAt(
  seed: number,
  roundNo: number,
  length: number,
): Traveller[] {
  return Array.from({ length }, (_, i) => travellerAt(seed, roundNo + 1 + i));
}

/** A traveller's face, one frame row of their sprite sheet. */
export type TravellerFace =
  "stand" | "talk" | "wait" | "tap" | "cross" | "happy";

/**
 * The traveller's face: talking while the prompt is said, waiting once half
 * their patience (the fuse) has run down and tapping a foot in its last
 * quarter, as the fuse ticks; happy when served and cross on a miss.
 */
export function travellerFace({
  phase,
  outcome,
  speaking,
  fuseLit,
}: {
  phase: Phase;
  outcome: Pick<Outcome, "reason"> | null;
  /** The device voice is saying the prompt. */
  speaking: boolean;
  fuseLit: number;
}): TravellerFace {
  if (phase === "resolving" && outcome) {
    return outcome.reason === "correct" ? "happy" : "cross";
  }

  if (speaking) {
    return "talk";
  }

  if (phase !== "playing") {
    return "stand";
  }

  if (fuseLit <= FUSE_TICK_FROM) {
    return "tap";
  }

  return fuseLit <= FUSE_SEGMENTS / 2 ? "wait" : "stand";
}

/**
 * HOW TO PLAY's three steps at a difficulty, by message key (#1248): at
 * HARD the traveller is only heard, and at EASY the answer is picked from
 * four.
 */
export const ticketHowToSteps = (difficulty: Difficulty) =>
  [
    difficulty === "hard"
      ? "numbers.hardAskStep"
      : "minigameInfo.numbers.steps.0",
    difficulty === "easy" ? "numbers.pickStep" : "minigameInfo.numbers.steps.1",
    "minigameInfo.numbers.steps.2",
  ] as const;
