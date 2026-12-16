import { en } from "@fluency-arcade/core/i18n/en";
import scenesJson from "@fluency-arcade/core/packs/pl-en/scenes.json" with { type: "json" };
import { scenesSchema } from "@fluency-arcade/core/packs/schema";
import { expect } from "@playwright/test";

import { test } from "./fixtures/guest";
import { expectHydrated } from "./fixtures/hydration";

const [scene] = scenesSchema.parse(scenesJson);

test.use({ guestPack: "pl-en", voiceLang: "pl-PL" });

test("in Polish, the hub's STORY card opens the first scene", async ({
  page,
}) => {
  const story = page.getByRole("link", { name: new RegExp(en.nav.story) });

  await page.goto("/");
  await expectHydrated(story);
  await story.click();
  await page.getByRole("link", { name: new RegExp(scene.name, "i") }).click();
  await expect(page).toHaveURL(`/story/${scene.id}`);
});
