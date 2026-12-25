import { youLines } from "@fluency-arcade/core/features/story/scenes";
import { en } from "@fluency-arcade/core/i18n/en";
import scenesJson from "@fluency-arcade/core/packs/ko-en/scenes.json";
import { scenesSchema } from "@fluency-arcade/core/packs/schema";
import { expect } from "@playwright/test";

import { test } from "./fixtures/signedIn";
import { build } from "./fixtures/story";

/** Played in Korean, by a fresh player with no scene cleared yet. */
test.use({ guestPack: "ko-en", voiceLang: "ko-KR" });

const [scene, second] = scenesSchema.parse(scenesJson);
const lines = youLines(scene);

test("A signed-in player clears the first scene: NEXT SCENE has the focus and Enter opens the second", async ({
  page,
}) => {
  await page.goto(`/story/${scene.id}/play/easy`);

  for (const i of lines.keys()) {
    await build(page, lines, i, "right");
  }

  await expect(page.getByText(en.story.over.cleared)).toBeVisible();

  const next = page.getByRole("link", { name: en.story.over.nextScene });

  await expect(next).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(`/story/${second.id}`);
});

test("A signed-in player's STUDY step has its arrow, not the guest's padlock", async ({
  page,
}) => {
  await page.goto(`/story/${scene.id}`);

  const study = page.getByRole("link", {
    name: new RegExp(en.story.steps.study),
  });

  await expect(
    study.getByRole("img", { name: en.story.opensStudy }),
  ).toBeVisible();
  await expect(
    study.getByRole("img", { name: en.story.lockedAria }),
  ).toHaveCount(0);
});
