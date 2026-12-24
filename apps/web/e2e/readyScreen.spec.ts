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
 * setting changes, and START sits in one spot in all five games. Played as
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
  await openReady(page, "/arcade/wordbies");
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

  await settingRow(page, en.readyChips.directionLabel)
    .getByRole("radio")
    .last()
    .click();
  await settingValue(
    page,
    en.readyChips.answerByLabel,
    en.readyChips.answerBy.pick,
  ).click();
  expect((await dialog.boundingBox())?.height).toBe(height);
  await closeSettings(page);
  expect(await readyBoxes(page)).toEqual(before);
});

test("START sits in the same spot in all five games", async ({ page }) => {
  await openReady(page, "/arcade/dance-off");
  const spot = await box(start(page));

  for (const url of [
    "/arcade/wordbies",
    "/arcade/avalanche-run",
    "/arcade/ticket-office",
    "/arcade/letter-soup",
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
  await openReady(page, "/arcade/wordbies");
  const difficulty = chip(page, en.difficulty.label);
  const direction = settingRow(page, en.readyChips.directionLabel).getByRole(
    "radio",
  );

  await page.keyboard.press("1");
  await expect(difficulty).toHaveAccessibleName(/HARD/);
  await page.keyboard.press("2");
  await expect(page.getByRole("dialog")).toBeVisible();
  // In the pop-up, 1 steps its first row, not the difficulty.
  await expect(direction.first()).toBeChecked();
  await page.keyboard.press("1");
  await expect(direction.last()).toBeChecked();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(difficulty).toHaveAccessibleName(/HARD/);
  await expect(page).toHaveURL("/arcade/wordbies");

  // Ticket office (#1248) and Dance-off (#1250) have their own difficulty, which sets how they are answered, so no SETTINGS: 1 steps it, 2 opens nothing.
  for (const url of ["/arcade/ticket-office", "/arcade/dance-off"]) {
    await openReady(page, url);
    await expect(difficulty).toHaveAccessibleName(/NORMAL/);
    await page.keyboard.press("1");
    await expect(difficulty).toHaveAccessibleName(/HARD/);
    await expect(settingsChip(page)).toHaveCount(0);
    await page.keyboard.press("2");
    await expect(page.getByRole("dialog")).toHaveCount(0);
  }
});

test("Dance-off's answer row follows the difficulty, and nothing else on the floor moves (#1250)", async ({
  page,
}) => {
  await openReady(page, "/arcade/dance-off");
  const difficulty = chip(page, en.difficulty.label);
  const replay = page.getByRole("button", {
    name: en.listening.replayAria,
    exact: true,
  });
  const picks = page
    .getByRole("group", { name: en.listening.meaningPicksLabel })
    .getByRole("button");
  const built = page.getByRole("status", { name: en.listening.builtLabel });
  const spot = await box(replay);

  // NORMAL builds; stepping round HARD, EASY and back to NORMAL.
  await expect(built).toBeVisible();

  for (const [name, picked] of [
    ["HARD", false],
    ["EASY", true],
    ["NORMAL", false],
  ] as const) {
    await difficulty.click();
    await expect(difficulty).toHaveAccessibleName(new RegExp(name));
    await expect(picks).toHaveCount(picked ? 4 : 0);
    await expect(built).toHaveCount(picked ? 0 : 1);
    expect(await box(replay)).toEqual(spot);
  }
});
