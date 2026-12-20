/** An env value Expo set at build time, or `fallback` when it didn't. */
export function envText(value: unknown, fallback: string): string {
  return typeof value === "string" && value !== "" ? value : fallback;
}
