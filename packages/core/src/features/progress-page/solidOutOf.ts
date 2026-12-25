import type { BreakdownRow } from "./breakdown.ts";

/** A row's SOLID out of all its items, in an app's translator, which reads these keys. */
type SolidCopy = (
  key: `progressPage.breakdown.${"topicSolid" | "topicSolidAria" | "skillSolidAria"}`,
  values: { solid: number; words: number; share?: number; name?: string },
) => string;

/**
 * A topic row's SOLID (#1003), or a SKILL word or grammar row's (#604):
 * its SOLID items out of all its `words`, as the row shows it, and read
 * out with the share and the row's `name` in words; null on a row with no
 * such count (`words` null).
 */
export function solidOutOf(
  {
    by,
    series,
    words,
  }: Pick<BreakdownRow, "by" | "words"> & {
    series: { solid: number };
  },
  name: string,
  t: SolidCopy,
): { value: string; aria: string } | null {
  if (words === null) {
    return null;
  }

  const count = { solid: series.solid, words };

  return {
    value: t("progressPage.breakdown.topicSolid", count),
    aria: t(
      by === "skill"
        ? "progressPage.breakdown.skillSolidAria"
        : "progressPage.breakdown.topicSolidAria",
      { ...count, share: Math.round((100 * series.solid) / words), name },
    ),
  };
}
