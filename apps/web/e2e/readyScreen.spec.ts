import { en } from "@fluency-arcade/core/i18n/en";
import { expect, type Locator, type Page } from "@playwright/test";

import {
  chip,
  closeSettings,
  openSettings,
  settingRow,
  settingsChip,
  settingValue,
} from "./fixtures/chips";
import { test } from "./fixtures/guest";
import { expectHydrated } from "./fixtures/hydration";

/**
 * An arcade game's ready screen (#859): under START only the difficulty,
 * SETTINGS and ?, with the rest in a SETTINGS pop-up; nothing moves as a
 * setting changes, and START sits in one spot in all four games. Played as
 * a guest.
 */

const start = (page: Page) => page.getByRole("button", { name: en.start });

/** Where a control sits on screen, to the pixel. */
async function box(locator: Locator) {
  const b = await locator.boundingBox();

  return b && [b.x, b.y, b.width, b.height].map(Math.round);
}

/** START and the row under it, where they sit. */
const readyBoxes = async (page: Page) => [
  await box(start(page)),
  await box(chip(page, en.difficulty.label)),
  await box(settingsChip(page)),
];

async function openReady(page: Page, url: string) {
  await page.goto(url);
  await expectHydrated(chip(page, en.difficulty.label));
}

test("nothing moves as the settings change, under START or in SETTINGS", async ({
  page,
}) => {
  await openReady(page, "/arcade/dance-off");
  const before = await readyBoxes(page);
  const difficulty = chip(page, en.difficulty.label);

  // The difficulty steps round its three values; its chip keeps its width.
  for (const name of ["HARD", "EASY", "NORMAL"] as const) {
    await difficulty.click();
    await expect(difficulty).toHaveAccessibleName(new RegExp(name));
    expect(await readyBoxes(page)).toEqual(before);
  }

  await openSettings(page);
  const dialog = page.getByRole("dialog");
  const height = (await dialog.boundingBox())?.height;
  const build = settingValue(
    page,
    en.readyChips.answerByLabel,
    en.readyChips.answerBy.build,
  );

  // With WORDS, BUILD stays in its place, greyed.
  await expect(build).toBeDisabled();
  await settingValue(
    page,
    en.listening.textLabel,
    en.race.texts.sentences,
  ).click();
  // With SENTENCES, BUILD can be picked, and ANSWER IN is greyed in place.
  await expect(build).toBeEnabled();
  await expect(
    settingRow(page, en.readyChips.answerInLabel).getByRole("radio").first(),
  ).toBeDisabled();
  await settingValue(
    page,
    en.readyChips.answerByLabel,
    en.readyChips.answerBy.pick,
  ).click();
  expect((await dialog.boundingBox())?.height).toBe(height);
  await closeSettings(page);
  expect(await readyBoxes(page)).toEqual(before);
});

test("START sits in the same spot in all four games", async ({ page }) => {
  await openReady(page, "/arcade/dance-off");
  const spot = await box(start(page));

  for (const url of [
    "/arcade/wordbies",
    "/arcade/avalanche-run",
    "/arcade/ticket-office",
  ]) {
    await openReady(page, url);
    expect(await box(start(page))).toEqual(spot);
  }
});

test("the ready screen's keys: 1 steps the difficulty, 2 opens SETTINGS, its own keys step its rows", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "The number keys are for a keyboard.");
  await openReady(page, "/arcade/dance-off");
  const difficulty = chip(page, en.difficulty.label);
  const text = (value: string) =>
    settingValue(page, en.listening.textLabel, value);

  await page.keyboard.press("1");
  await expect(difficulty).toHaveAccessibleName(/HARD/);
  await page.keyboard.press("2");
  await expect(page.getByRole("dialog")).toBeVisible();
  // In the pop-up, 1 steps its first row, not the difficulty.
  await page.keyboard.press("1");
  await expect(text(en.race.texts.sentences)).toBeChecked();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(difficulty).toHaveAccessibleName(/HARD/);
  await expect(page).toHaveURL("/arcade/dance-off");

  // Ticket office has its own difficulty too (#867), which sets how it is answered, so no SETTINGS (#1248): 1 steps it, 2 opens nothing.
  await openReady(page, "/arcade/ticket-office");
  await expect(difficulty).toHaveAccessibleName(/NORMAL/);
  await page.keyboard.press("1");
  await expect(difficulty).toHaveAccessibleName(/HARD/);
  await expect(settingsChip(page)).toHaveCount(0);
  await page.keyboard.press("2");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
