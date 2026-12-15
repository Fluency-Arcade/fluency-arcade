import { en } from "@fluency-arcade/core/i18n/en";
import { expect, type Locator, type Page } from "@playwright/test";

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

/** The space between the bottom of a game's answer row and the bottom of the window. */
const spaceBelow = (row: Locator) =>
  row.evaluate((el) => window.innerHeight - el.getBoundingClientRect().bottom);

/**
 * An answer row sits at the bottom of the window, under a scene that takes
 * the height left: only the strip's own padding and the board's edge are
 * below it, never an empty band (#840).
 */
async function expectAtBottom(page: Page, row: Locator) {
  await expect(row).toBeVisible();
  const height = await page.evaluate(() => window.innerHeight);

  await expect.poll(() => spaceBelow(row)).toBeLessThan(height * 0.15);
  await expect.poll(() => spaceBelow(row)).toBeGreaterThanOrEqual(0);
}

test("each arcade game's answer row sits at the bottom of the screen", async ({
  page,
}) => {
  await page.goto("/play?game=listening");
  await expectAtBottom(
    page,
    page.getByRole("textbox", { name: en.listening.answerLabel }),
  );

  await page.goto("/wordbies");
  await expectAtBottom(
    page,
    page.getByRole("textbox", { name: en.inputLabel }),
  );

  // Avalanche run's answer row is its page of text, which the hidden input sits in.
  await page.goto("/play?game=typing-race");
  await page.getByRole("button", { name: en.start }).click();
  await expectAtBottom(
    page,
    page.getByRole("textbox", { name: en.race.inputLabel }).locator(".."),
  );

  await page.goto("/play?game=numbers");
  await page.getByRole("button", { name: en.start }).click();
  const boxes = page.getByRole("main").getByRole("textbox");

  await expect(boxes.first()).toBeEditable();
  await expectAtBottom(page, boxes.last());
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
