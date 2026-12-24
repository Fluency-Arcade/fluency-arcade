/** About a double tap's time: too short to read a step that has just appeared. */
const DOUBLE_TAP_MS = 300;

/**
 * Whether a press at `now` comes too soon after its step appeared at
 * `shownAt` (null: not yet on screen) to be the player's answer to it.
 */
export const pressTooSoon = (shownAt: number | null, now: number): boolean =>
  shownAt === null || now - shownAt < DOUBLE_TAP_MS;
