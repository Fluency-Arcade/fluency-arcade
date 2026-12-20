/** The Progress page's switches as an address names them: the web's `?window=` and `?by=`, the app's route params. */
import type { Breakdown } from "./breakdown.ts";
import { type ProgressWindow, WINDOWS } from "./progressSeries.ts";

type Params = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => [v].flat().at(0);

/** The window the address names (`window=3m`); 4 WEEKS when missing or unknown. */
export function readWindow(params: Params): ProgressWindow {
  const v = first(params.window);

  return WINDOWS.find((w) => w === v) ?? "4w";
}

/** The breakdown table's switch the address names (`by=prompt`), one of those the pack `offers`; GAME when missing, unknown or not offered. */
export function readBy(
  params: Params,
  offers: readonly Breakdown[],
): Breakdown {
  const v = first(params.by);

  return offers.find((b) => b === v) ?? "game";
}
