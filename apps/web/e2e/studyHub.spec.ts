import { en } from "@fluency-arcade/core/i18n/en";
import { expect, type Page } from "@playwright/test";

import { test } from "./fixtures/guest";
import { expectHydrated } from "./fixtures/hydration";

/**
 * The study hub (#1220): the hub's STUDY card opens `/study`, two cards,
 * STUDY (study mode's options board) and WORDBOOK, which a guest can open
 * too. BACK from either comes back to it, and its own BACK goes to the hub.
 * A link that picks a deck skips it.
 */

const card = (page: Page, name: string) =>
  page
    .getByRole("navigation", { name: en.study.hubLabel })
    .getByRole("link", { name, exact: true });

/** The top bar's BACK, landing on `to`. */
async function back(page: Page, to: string) {
  const link = page.getByRole("link", { name: en.nav.backAria, exact: true });

  await expectHydrated(link);
  await link.click();
  await expect(page).toHaveURL(to);
}

test("the study hub opens study mode and the Wordbook, and BACK comes back to it", async ({
  page,
}) => {
  const study = page.getByRole("link", { name: new RegExp(en.nav.study) });

  await page.goto("/");
  await expectHydrated(study);
  await study.click();
  await expect(page).toHaveURL("/study");
  await expect(
    page.getByRole("heading", { name: en.study.title, level: 1 }),
  ).toBeVisible();

  await expectHydrated(card(page, en.nav.study));
  await card(page, en.nav.study).click();
  await expect(page).toHaveURL("/study/session");
  await expect(page.getByText(en.study.guestTitle)).toBeVisible();
  await back(page, "/study");

  await card(page, en.study.wordbook).click();
  await expect(page).toHaveURL("/wordbook");
  await back(page, "/study");
  await back(page, "/");
});

test("the arrow keys move between the study hub's cards", async ({ page }) => {
  await page.goto("/study");
  const studyCard = card(page, en.nav.study);

  await expectHydrated(studyCard);
  // Side by side on a desktop, one under the other on a phone.
  const [next, previous] =
    (page.viewportSize()?.width ?? 0) < 600
      ? (["ArrowDown", "ArrowUp"] as const)
      : (["ArrowRight", "ArrowLeft"] as const);

  await studyCard.focus();
  await page.keyboard.press(next);
  await expect(card(page, en.study.wordbook)).toBeFocused();
  await page.keyboard.press(previous);
  await expect(studyCard).toBeFocused();
});

test("an old study link that picks a deck opens the options board on it", async ({
  page,
}) => {
  await page.goto("/study?deck=due");
  await expect(page).toHaveURL("/study/session?deck=due");
});
