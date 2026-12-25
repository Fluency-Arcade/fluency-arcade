/**
 * How a Letter soup run looks on the board (#1290): the flames of its time
 * bar still lit, and each letter's tile. Plain functions, the same in every
 * app; relative imports keep it loadable by `node --test`.
 */
import { LETTER_SOUP } from "../../config/letterSoup.ts";
import type { SoupState } from "./soupRun.ts";

/** The time bar's flames still lit, of `LETTER_SOUP.flames`: they go out one by one, the last as the time ends. */
export function flamesLit(
  state: Pick<SoupState, "dealt" | "dealtAt" | "timeMs" | "clockAt">,
): number {
  if (!state.dealt) {
    return LETTER_SOUP.flames;
  }

  const left = state.dealtAt + state.timeMs - state.clockAt;
  const lit = Math.ceil((left / state.timeMs) * LETTER_SOUP.flames);

  return Math.min(LETTER_SOUP.flames, Math.max(0, lit));
}

/** How a letter of the pot looks: held (gold), in a wrong pick (shaking), in a found word (teal), in a word left at TIME UP (red), or plain. */
export type CellLook = "held" | "wrong" | "found" | "left" | "plain";

export function cellLook(state: SoupState, cell: number): CellLook {
  const { dealt, found, band } = state;

  if (state.held === cell) {
    return "held";
  }

  if (state.wrong?.cells.includes(cell)) {
    return "wrong";
  }

  const words = dealt?.pot.placed ?? [];

  if (found.some((i) => words[i]?.cells.includes(cell))) {
    return "found";
  }

  return band?.kind === "timeUp" && words.some((w) => w.cells.includes(cell))
    ? "left"
    : "plain";
}
