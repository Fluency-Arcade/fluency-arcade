/** A topic row's interface text: an app's translator, which reads these keys. */
type SolidCopy = (
  key: `progressPage.breakdown.${"topicSolid" | "topicSolidAria"}`,
  values: { solid: number; words: number; share?: number; name?: string },
) => string;

/**
 * A topic row's SOLID (#1003), its SOLID words out of all its `words`: as
 * the row shows it, and read out with the share and the topic's `name` in
 * words; null on a row that isn't a topic's (`words` null).
 */
export function topicSolid(
  solid: number,
  words: number | null,
  name: string,
  t: SolidCopy,
): { value: string; aria: string } | null {
  if (words === null) {
    return null;
  }

  const count = { solid, words };

  return {
    value: t("progressPage.breakdown.topicSolid", count),
    aria: t("progressPage.breakdown.topicSolidAria", {
      ...count,
      share: Math.round((100 * solid) / words),
      name,
    }),
  };
}
