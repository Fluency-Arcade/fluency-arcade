import { en } from "@fluency-arcade/core/i18n/en";
import { expect, type Page } from "@playwright/test";

import { expectHydrated } from "./hydration";
import { t } from "./text";

/** The difficulty chip under START on a game's ready screen (#823), by the setting's name. */
export const chip = (page: Page, label: string) =>
  page.getByRole("button", { name: new RegExp(`^${label}: `) });

/** The difficulty chip's accessible name: the setting and the value it shows. */
export const chipName = (label: string, value: string) =>
  t("readyChips.chipAria", { label, value });

/** The ? chip, which opens HOW TO PLAY. */
export const howToChip = (page: Page) =>
  page.getByRole("button", { name: en.readyChips.howToAria });

/** The SETTINGS chip under START (#859), which opens the game's SETTINGS pop-up. */
export const settingsChip = (page: Page) =>
  page.getByRole("button", { name: en.readyChips.settings, exact: true });

/** A value in a row of the open SETTINGS pop-up, by the row's name. */
export const settingValue = (page: Page, label: string, value: string) =>
  page
    .getByRole("dialog")
    .getByRole("radiogroup", { name: label })
    .getByRole("radio", { name: value, exact: true });

/** A row of the open SETTINGS pop-up, by its name. */
export const settingRow = (page: Page, label: string) =>
  page.getByRole("dialog").getByRole("radiogroup", { name: label });

/** Opens the SETTINGS pop-up from the ready screen. */
export async function openSettings(page: Page) {
  await expectHydrated(settingsChip(page));
  await settingsChip(page).click();
  await expect(page.getByRole("dialog")).toBeVisible();
}

/** Closes the SETTINGS pop-up with DONE. */
export async function closeSettings(page: Page) {
  await page
    .getByRole("dialog")
    .getByRole("button", { name: en.readyChips.done })
    .click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
}

/**
 * Sets a setting to `value`: the difficulty chip is stepped until it shows
 * it, any other setting picked in the SETTINGS pop-up.
 */
export async function setChip(page: Page, label: string, value: string) {
  if (label !== en.difficulty.label) {
    await openSettings(page);
    await settingValue(page, label, value).click();
    await expect(settingValue(page, label, value)).toBeChecked();
    await closeSettings(page);

    return;
  }

  const setting = chip(page, label);
  const name = chipName(label, value);

  await expectHydrated(setting);

  for (
    let i = 0;
    i < 4 && (await setting.getAttribute("aria-label")) !== name;
    i++
  ) {
    await setting.click();
  }

  await expect(setting).toHaveAccessibleName(name);
}

/** Checks in the SETTINGS pop-up that a setting is set to `value`. */
export async function expectSetting(page: Page, label: string, value: string) {
  await openSettings(page);
  await expect(settingValue(page, label, value)).toBeChecked();
  await closeSettings(page);
}
