import type { Phase } from "./types.ts";

/**
 * Whether BACK takes a game back to its ready screen rather than leaving it
 * (#1175): one level up, from a round or game over, in a game with settings
 * to change there. On the ready screen, and in a game with none, it leaves.
 */
export const backToReady = (phase: Phase, settings: boolean): boolean =>
  settings && phase !== "idle";
