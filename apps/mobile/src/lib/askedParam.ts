/**
 * The value a route param asks for, where it is one of `values`, the first
 * of a repeated param; undefined for any other, which is ignored unsaved
 * (TRIPS YOU UP's PLAY, #1211, as WEAKEST TOPIC's `topic`, #1056).
 */
export function askedParam<T extends string>(
  values: readonly T[],
  param: string | string[] | undefined,
): T | undefined {
  const asked = Array.isArray(param) ? param[0] : param;

  return values.find((v) => v === asked);
}
