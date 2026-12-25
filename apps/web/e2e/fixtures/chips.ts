import { en } from "@fluency-arcade/core/i18n/en";
import { expect, type Page } from "@playwright/test";

import { expectHydrated } from "./hydration";
import { t } from "./text";

/** A chip under START on a game's ready screen, by the setting's name: the difficulty (#823) or Wordbies' language (#1252). */
export const chip = (page: Page, label: string) =>
  page.getByRole("button", { name: new RegExp(`^${label}: `) });

/** A chip's accessible name: the setting and the value it shows. */
export const chipName = (label: string, value: string) =>
  t("readyChips.chipAria", { label, value });

/** The ? chip, which opens HOW TO PLAY. */
export const howToChip = (page: Page) =>
  page.getByRole("button", { name: en.readyChips.howToAria });

/** A SETTINGS chip under START, which no game has now (#1252, #1253): its text went with it. */
export const settingsChip = (page: Page) =>
  page.getByRole("button", { name: "SETTINGS", exact: true });

/** Sets a chip under START to `value`, stepping it until it shows it. */
export async function setChip(page: Page, label: string, value: string) {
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
