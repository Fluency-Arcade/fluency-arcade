/** The word stats page's switches as an address names them: the web's `?range=` and `?games=`, the app's route params. */
import { SPEED_RANGES, type SpeedRange } from "./speedLanes.ts";

type Params = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => [v].flat().at(0);

/** The time range the address names (`range=7d`); 30 DAYS when missing or unknown. */
export function readRange(params: Params): SpeedRange {
  const v = first(params.range);

  return SPEED_RANGES.find((r) => r === v) ?? "30d";
}

/** The games the address chooses (`games=a,b`, `gameKey`s), in the page's order `keys`; every game when it names none it knows. */
export function readChosen(params: Params, keys: readonly string[]) {
  const named = new Set(first(params.games)?.split(","));
  const chosen = keys.filter((k) => named.has(k));

  return chosen.length > 0 ? chosen : [...keys];
}

/** The games chosen once a compare chip's game `key` is turned off or on, in the page's order; null for the last game on, which stays on. */
export function chipGames(
  chosen: readonly string[],
  keys: readonly string[],
  key: string,
) {
  const next = chosen.includes(key)
    ? chosen.filter((k) => k !== key)
    : keys.filter((k) => k === key || chosen.includes(k));

  return next.length > 0 ? next : null;
}

/** The address's `games`: the chosen games, left out (undefined) when every game is on. */
export const gamesParam = (
  chosen: readonly string[],
  keys: readonly string[],
) => (chosen.length === keys.length ? undefined : chosen.join(","));
