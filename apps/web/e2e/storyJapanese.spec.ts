import { youLines } from "@fluency-arcade/core/features/story/scenes";
import { en } from "@fluency-arcade/core/i18n/en";
import scenesJson from "@fluency-arcade/core/packs/ja-en/scenes.json" with { type: "json" };
import { scenesSchema } from "@fluency-arcade/core/packs/schema";
import { expect, type Page } from "@playwright/test";

import { band } from "./fixtures/duel";
import { test } from "./fixtures/guest";
import { expectHydrated } from "./fixtures/hydration";
import { t } from "./fixtures/text";

const [scene] = scenesSchema.parse(scenesJson);
const lines = youLines(scene);

test.use({ guestPack: "ja-en", voiceLang: "ja-JP" });

/** A YOU line's hand-split tiles, the final 。 or ？ shown apart. */
const tilesOf = (i: number) =>
  (lines[i].tiles ?? []).map((tile, k, all) =>
    k === all.length - 1 ? tile.replace(/[。？！]+$/u, "") : tile,
  );

/** Places line `i`'s tiles in order, or back to front, and checks it. */
async function build(page: Page, i: number, order: "right" | "reversed") {
  const row = page.getByRole("group", { name: en.sentence.tileRow });
  const tiles = tilesOf(i);

  await expect(
    page.getByText(t("story.lineOf", { n: i + 1, total: lines.length })),
  ).toBeVisible();
  await expect(row.getByRole("button").first()).toBeEnabled();

  for (const tile of order === "right" ? tiles : tiles.reverse()) {
    await row.getByRole("button", { name: tile, exact: true }).first().click();
  }

  await page.getByRole("button", { name: en.sentence.check }).click();
}

test("in Japanese, the first scene at Easy deals each line's own tiles", async ({
  page,
}) => {
  const story = page.getByRole("link", { name: new RegExp(en.nav.story) });

  await page.goto("/");
  await expectHydrated(story);
  await story.click();
  await page.getByRole("link", { name: new RegExp(scene.name, "i") }).click();
  await expect(page).toHaveURL(`/story/${scene.id}`);
  await page.getByRole("link", { name: en.story.start }).click();
  await expect(page).toHaveURL(`/story/${scene.id}/play/easy`);

  await build(page, 0, "right");
  await expect(band(page, en.correct)).toBeVisible();

  await build(page, 1, "reversed");
  await expect(band(page, en.wrong)).toBeVisible();
});

// Scene names and counts fell out of the fixed-height cards at 320px (#1324).
test("in Japanese, every scene card holds all of its text on a 320px phone", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 693 });
  await page.goto("/story");

  const cards = page
    .getByRole("list", { name: en.story.scenesLabel })
    .getByRole("listitem");

  await expect(cards).toHaveCount(scenesSchema.parse(scenesJson).length);

  for (const card of await cards.all()) {
    const spill = await card.evaluate((item) => {
      const box = item.getBoundingClientRect();

      return [...item.querySelectorAll("span")].some((part) => {
        const rect = part.getBoundingClientRect();

        return (
          rect.width > 0 &&
          (rect.top < box.top ||
            rect.bottom > box.bottom ||
            rect.left < box.left ||
            rect.right > box.right)
        );
      });
    });

    expect(spill, await card.innerText()).toBe(false);
  }
});
