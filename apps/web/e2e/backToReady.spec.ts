import { en } from "@fluency-arcade/core/i18n/en";
import { expect, type Page } from "@playwright/test";

import { chip } from "./fixtures/chips";
import { gameOver, playToGameOver } from "./fixtures/duel";
import { test } from "./fixtures/guest";
import { expectHydrated } from "./fixtures/hydration";

/**
 * BACK steps back one level in an arcade game (#1175): from a round or game
 * over to the ready screen, with its settings as last chosen; from the
 * ready screen to ARCADE. Played as a guest.
 */

const start = (page: Page) => page.getByRole("button", { name: en.start });
/** BACK during a game or at game over, named for where it goes. */
const backToReady = (page: Page) =>
  page.getByRole("button", { name: en.nav.backToReadyAria });
/** BACK on the ready screen, which leaves. */
const back = (page: Page) =>
  page.getByRole("button", { name: en.nav.backAria, exact: true });

/** The ready screen: START over its settings, the difficulty first. */
async function expectReady(page: Page) {
  await expect(start(page)).toBeVisible();
  await expect(chip(page, en.difficulty.label)).toBeVisible();
}

test("Ticket office: BACK at game over shows the ready screen as set, BACK there leaves to ARCADE", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/arcade/ticket-office");
  const difficulty = chip(page, en.difficulty.label);

  await expectHydrated(difficulty);
  await difficulty.click();
  await expect(difficulty).toHaveAccessibleName(/HARD/);
  await start(page).click();
  await playToGameOver(page, 3);

  await backToReady(page).click();
  await expect(gameOver(page)).toBeHidden();
  await expectReady(page);
  await expect(difficulty).toHaveAccessibleName(/HARD/);
  await expect(page).toHaveURL("/arcade/ticket-office");

  // The difficulty changes there, and BACK on the ready screen leaves.
  await difficulty.click();
  await expect(difficulty).toHaveAccessibleName(/EASY/);
  await back(page).click();
  await expect(page).toHaveURL("/arcade");
});

test("Avalanche run: BACK during a run shows the ready screen", async ({
  page,
}) => {
  await page.goto("/arcade/avalanche-run");
  await expectHydrated(chip(page, en.difficulty.label));
  await start(page).click();
  await expect(
    page.getByRole("group", { name: en.race.textLabel, exact: true }),
  ).toBeVisible();

  await backToReady(page).click();
  await expectReady(page);
  await expect(page).toHaveURL("/arcade/avalanche-run");
});

test("Wordbies: BACK during a run shows the ready screen, then leaves to ARCADE", async ({
  page,
}) => {
  await page.goto("/arcade/wordbies");
  await expectHydrated(chip(page, en.readyChips.languageLabel));
  await start(page).click();
  await expect(
    page.getByRole("textbox", { name: en.inputLabel }),
  ).toBeEditable();

  await backToReady(page).click();
  await expectReady(page);
  await expect(backToReady(page)).toBeHidden();
  await page.getByRole("button", { name: en.wordbies.backAria }).click();
  await expect(page).toHaveURL("/arcade");
});

test("Escape at game over shows the ready screen", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "Escape is a keyboard's.");
  await page.clock.install();
  await page.goto("/arcade/ticket-office");
  await expectHydrated(chip(page, en.difficulty.label));
  await start(page).click();
  await playToGameOver(page, 3);

  await page.keyboard.press("Escape");
  await expectReady(page);
  await expect(page).toHaveURL("/arcade/ticket-office");
});
