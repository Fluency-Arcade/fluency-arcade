import { en } from "@fluency-arcade/core/i18n/en";
import { expect, type Page } from "@playwright/test";

import { test } from "./fixtures/guest";
import { expectHydrated } from "./fixtures/hydration";
import { t } from "./fixtures/text";

/**
 * The ARCADE page (#823): every game as an equal card, Wordbies included,
 * opened from the hub; Single player's old addresses land on it.
 */

/** A game's card on the ARCADE page, which opens its ready screen. */
const card = (page: Page, name: string) =>
  page.getByRole("link", { name: new RegExp(name, "i") });

const GAMES = [
  en.wordbies.title,
  en.modes["typing-race"],
  en.modes.listening,
  en.modes.numbers,
];

test("the hub's ARCADE opens one list of every game", async ({ page }) => {
  await page.goto("/");
  const arcade = page.getByRole("link", { name: new RegExp(en.nav.arcade) });

  await expectHydrated(arcade);
  await arcade.click();
  await expect(page).toHaveURL("/arcade");
  await expect(page).toHaveTitle(new RegExp(`^${en.nav.arcadeTitle}`));

  for (const name of GAMES) {
    await expect(card(page, name)).toBeVisible();
  }

  // The practice games are played from practice, Daily and story mode.
  await expect(card(page, en.modes["word-strike"])).toHaveCount(0);

  await card(page, en.modes["typing-race"]).click();
  await expect(page).toHaveURL("/play?game=typing-race");
  await expect(page.getByRole("button", { name: en.start })).toBeVisible();
});

test("Single player's old addresses land on the ARCADE page", async ({
  page,
}) => {
  for (const path of ["/single-player", "/play"]) {
    await page.goto(path);
    await expect(page).toHaveURL("/arcade");
    await expect(card(page, en.wordbies.title)).toBeVisible();
  }
});

test("a number key opens the game with that number", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "The number keys are for a keyboard.");
  await page.goto("/arcade");
  await expectHydrated(card(page, en.modes.numbers));
  await page.keyboard.press("4");
  await expect(page).toHaveURL("/play?game=numbers");
});

test.describe("with no voice for the language", () => {
  test.use({ voiceLang: "xx-XX" });

  test("Dance-off and Ticket office are dimmed with a note", async ({
    page,
  }) => {
    await page.goto("/arcade");
    await expect(
      page.getByText(t("arcadePage.noVoice", { language: "Spanish" })),
    ).toHaveCount(2);
    await expect(card(page, en.modes.listening)).toHaveCount(0);
    await expect(card(page, en.modes.numbers)).toHaveCount(0);
    await expect(card(page, en.modes["typing-race"])).toBeVisible();
  });
});
