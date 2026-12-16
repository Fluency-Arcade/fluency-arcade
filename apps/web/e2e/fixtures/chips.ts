import { en } from "@fluency-arcade/core/i18n/en";
import { expect, type Page } from "@playwright/test";

import { expectHydrated } from "./hydration";
import { t } from "./text";

/** A setting's chip under START on a game's ready screen (#823), by the setting's name. */
export const chip = (page: Page, label: string) =>
  page.getByRole("button", { name: new RegExp(`^${label}: `) });

/** A chip's accessible name: the setting and the value it shows. */
export const chipName = (label: string, value: string) =>
  t("readyChips.chipAria", { label, value });

/** The ? chip, which opens HOW TO PLAY. */
export const howToChip = (page: Page) =>
  page.getByRole("button", { name: en.readyChips.howToAria });

/** Steps a chip on until it shows `value`. */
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
