/** The Progress page's switches as an address names them: the web's `?window=` and `?by=`, the app's route params. */
import { type Breakdown, BREAKDOWNS } from "./breakdown.ts";
import { type ProgressWindow, WINDOWS } from "./progressSeries.ts";

type Params = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => [v].flat().at(0);

/** The window the address names (`window=3m`); 4 WEEKS when missing or unknown. */
export function readWindow(params: Params): ProgressWindow {
  const v = first(params.window);

  return WINDOWS.find((w) => w === v) ?? "4w";
}

/** The breakdown table's switch the address names (`by=prompt`); GAME when missing or unknown. */
export function readBy(params: Params): Breakdown {
  const v = first(params.by);

  return BREAKDOWNS.find((b) => b === v) ?? "game";
}
