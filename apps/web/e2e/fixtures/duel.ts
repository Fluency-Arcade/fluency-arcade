import { RULES } from "@fluency-arcade/core/config/game";
import { en } from "@fluency-arcade/core/i18n/en";
import { expect, type Locator, type Page } from "@playwright/test";

import { expectHydrated } from "./hydration";
import { t } from "./text";

/**
 * Opens a game from the hub as a player does: ARCADE, then the game's card
 * on the ARCADE page, up to its ready screen's START.
 */
export async function openGame(page: Page, name: string) {
  await page.goto("/");
  await openGameFromHub(page, name);
}

/** `openGame` from the hub already on screen, so the browser's router keeps the pages it holds. */
export async function openGameFromHub(page: Page, name: string) {
  const arcade = page.getByRole("link", { name: new RegExp(en.nav.arcade) });
  const card = page.getByRole("link", { name: new RegExp(name, "i") });

  await expectHydrated(arcade);
  await arcade.click();
  await expect(page).toHaveURL("/arcade");
  await expectHydrated(card);
  await card.click();
  await expect(page.getByRole("button", { name: en.start })).toBeVisible();
}

/** Opens a minigame and starts a duel, up to its first round. */
export async function startDuel(page: Page, name: string) {
  await openGame(page, name);
  await page.getByRole("button", { name: en.start }).click();
}

/** The player's hearts, showing `n` left. */
export const hearts = (page: Page, n: number) =>
  page.getByRole("img", {
    name: t("heartsAria", { who: en.you, n, max: RULES.startHearts }),
  });

/** The stage bar at stage 1, showing `n` right answers (each one breaks a rival heart). */
export const stageBar = (page: Page, n: number) =>
  page.getByRole("meter", {
    name: t("stageProgressAria", { stage: 1, n, max: RULES.startHearts }),
  });

/** The band after an answer: CORRECT, or THE ANSWER WAS with the answer. */
export const band = (page: Page, label: string) =>
  page.getByRole("status").filter({ hasText: label });

/**
 * Moves the clock on a second at a time until `state` shows, so no test waits
 * for a fuse or a timer in real time.
 */
export async function fastForwardTo(page: Page, state: Locator) {
  await expect(async () => {
    await page.clock.fastForward(1000);
    await expect(state).toBeVisible({ timeout: 100 });
  }).toPass({ intervals: [0], timeout: 20_000 });
}

/** Lets the fuse run out until only `left` hearts remain. */
export const runOutFuse = (page: Page, left: number) =>
  fastForwardTo(page, hearts(page, left));

/** Game over, with its START. */
export const gameOver = (page: Page) =>
  page.getByRole("status").filter({ hasText: en.gameOver });

/** Runs the fuse out on every heart left, up to game over. */
export async function playToGameOver(page: Page, heartsLeft: number) {
  for (let left = heartsLeft - 1; left >= 0; left--) {
    await runOutFuse(page, left);
  }

  await expect(gameOver(page)).toBeVisible();
}

/** START at game over plays a new duel with every heart back. */
export async function startAgain(page: Page) {
  await gameOver(page).getByRole("button", { name: en.start }).click();
  await expect(gameOver(page)).toBeHidden();
  await expect(hearts(page, RULES.startHearts)).toBeVisible();
}

/** The round's prompt: the first paragraph on the board. */
export const prompt = (page: Page) =>
  page.getByRole("main").getByRole("paragraph").first();
