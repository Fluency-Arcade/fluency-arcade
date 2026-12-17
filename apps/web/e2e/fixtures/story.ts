import { en } from "@fluency-arcade/core/i18n/en";
import type { SceneLine } from "@fluency-arcade/core/packs/types";
import { expect, type Page } from "@playwright/test";

import { t } from "./text";

/** A YOU line's tiles in its own order: its words, the full stop or ! at the end shown apart. */
const wordsOf = (line: string) => line.replace(/[.!?]+$/, "").split(" ");

/** Places YOU line `i` of `lines`' tiles in order, or back to front, and checks it. */
export async function build(
  page: Page,
  lines: SceneLine[],
  i: number,
  order: "right" | "reversed",
) {
  const tiles = page.getByRole("group", { name: en.sentence.tileRow });
  const words = wordsOf(lines[i].target);

  await expect(
    page.getByText(t("story.lineOf", { n: i + 1, total: lines.length })),
  ).toBeVisible();
  await expect(tiles.getByRole("button").first()).toBeEnabled();

  for (const word of order === "right" ? words : words.reverse()) {
    await tiles
      .getByRole("button", { name: word, exact: true })
      .first()
      .click();
  }

  await page.getByRole("button", { name: en.sentence.check }).click();
}
