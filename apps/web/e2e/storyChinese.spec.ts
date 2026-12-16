import { youLines } from "@fluency-arcade/core/features/story/scenes";
import { en } from "@fluency-arcade/core/i18n/en";
import { scenesSchema } from "@fluency-arcade/core/packs/schema";
import scenesJson from "@fluency-arcade/core/packs/zh-en/scenes.json" with { type: "json" };
import { expect } from "@playwright/test";

import { band } from "./fixtures/duel";
import { test } from "./fixtures/guest";
import { expectHydrated } from "./fixtures/hydration";
import { t } from "./fixtures/text";

const [scene] = scenesSchema.parse(scenesJson);
const lines = youLines(scene);
/** The first YOU line's hand-split tiles, the final 。 shown apart. */
const tiles = (lines[0].tiles ?? []).map((tile) => tile.replace(/。$/u, ""));

test.use({ guestPack: "zh-en", voiceLang: "zh-CN" });

test("in Chinese, the first scene at Easy deals the line's own tiles", async ({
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

  await expect(
    page.getByText(t("story.lineOf", { n: 1, total: lines.length })),
  ).toBeVisible();

  const row = page.getByRole("group", { name: en.sentence.tileRow });

  await expect(row.getByRole("button").first()).toBeEnabled();

  for (const tile of tiles) {
    await row.getByRole("button", { name: tile, exact: true }).first().click();
  }

  await page.getByRole("button", { name: en.sentence.check }).click();
  await expect(band(page, en.correct)).toBeVisible();
});
