import { en } from "@fluency-arcade/core/i18n/en";
import meta from "@fluency-arcade/core/packs/es-en/meta.json";
import { expect, type Page } from "@playwright/test";

import { expectHydrated } from "./hydration";
import { t } from "./text";

/** The study screen's options board (#1090). */
export const studyBoard = (page: Page) =>
  page.getByRole("region", { name: en.study.board.title });

/** One of the board's rows, by its label (`en.study.board.deck`). */
export const option = (page: Page, label: string) =>
  studyBoard(page).getByRole("group", { name: label, exact: true });

/** A row's ▸. */
const next = (page: Page, label: string) =>
  option(page, label).getByRole("button", {
    name: t("study.board.next", { option: label }),
  });

/** DIRECTION's single ways in PACK, as the row shows them. */
export const TO_TARGET = t("study.board.way", {
  from: meta.base.code.toUpperCase(),
  to: meta.target.code.toUpperCase(),
});
export const TO_BASE = t("study.board.way", {
  from: meta.target.code.toUpperCase(),
  to: meta.base.code.toUpperCase(),
});

/** Waits until the options board has hydrated, so its arrows take a press. */
export const studyHydrated = (page: Page) =>
  expectHydrated(next(page, en.study.board.deck));

/** Study mode, once its board has hydrated. */
export async function openStudy(page: Page, url = "/study/session") {
  await page.goto(url);
  await studyHydrated(page);
}

/**
 * Steps a row with ▸ until it shows `value`; ▸ skips greyed values, so a
 * value it can't reach fails. Each press changes the row at once.
 */
export async function stepTo(page: Page, label: string, value: string) {
  const row = option(page, label);

  for (let i = 0; i < 10 && !(await row.innerText()).includes(value); i++) {
    await next(page, label).click();
  }

  await expect(row).toContainText(value);
}

/** A row's ▸, pressed once. */
export const stepOnce = (page: Page, label: string) =>
  next(page, label).click();

/** START, reading STUDY N. */
export const startStudy = (page: Page, n: number) =>
  page.getByRole("button", { name: t("study.studyCount", { n }) });
