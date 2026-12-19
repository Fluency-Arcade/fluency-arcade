import { randomUUID } from "node:crypto";

import { STORY_GAME_IDS } from "@fluency-arcade/core/config/game";
import { en } from "@fluency-arcade/core/i18n/en";
import { expect, type Page } from "@playwright/test";

import * as schema from "../src/server/schema";
import { PACK, test as guest } from "./fixtures/guest";
import { expectHydrated } from "./fixtures/hydration";
import { test as signedIn, testDb } from "./fixtures/signedIn";

/**
 * Games unlocking through the story (#793): Wordbies is open from the
 * start, and each other ARCADE game is locked until its story scene is
 * cleared in the pack, or while the account has no best in it. A guest's
 * locked cards open sign-in.
 */

/** A game's card on the ARCADE page, open or locked. */
const card = (page: Page, name: string) =>
  page
    .getByRole("navigation", { name: en.arcadePage.listLabel })
    .getByRole("link", { name: new RegExp(name, "i") })
    .or(
      page
        .getByRole("navigation", { name: en.arcadePage.listLabel })
        .getByRole("button", { name: new RegExp(name, "i") }),
    );

const signInDialog = (page: Page) =>
  page.getByRole("dialog", { name: en.account.panelTitle });

guest(
  "a guest has Wordbies open and the other three games locked, each opening sign-in",
  async ({ page, isMobile }) => {
    await page.goto("/arcade");
    await expect(
      card(page, en.wordbies.title).and(page.getByRole("link")),
    ).toBeVisible();
    await expect(page.getByText(en.arcadePage.signInToUnlock)).toHaveCount(3);

    const danceOff = card(page, en.modes.listening);

    await expect(danceOff.and(page.getByRole("button"))).toContainText(
      en.arcadePage.signInToUnlock,
    );
    await expectHydrated(danceOff);
    await danceOff.click();
    await expect(signInDialog(page)).toBeVisible();

    if (!isMobile) {
      await page.keyboard.press("Escape");
      await expect(signInDialog(page)).toBeHidden();
      // Avalanche run's number key does what tapping its card does.
      await page.keyboard.press("2");
      await expect(signInDialog(page)).toBeVisible();
    }
  },
);

guest("a locked game's address goes back to ARCADE", async ({ page }) => {
  await page.goto("/arcade/dance-off");
  await expect(page).toHaveURL("/arcade");
  await expect(card(page, en.modes.listening)).toContainText(
    en.arcadePage.signInToUnlock,
  );
});

signedIn(
  "an account's locked card names its scene and opens it",
  async ({ page }) => {
    await page.goto("/arcade");
    await expect(card(page, en.modes.listening)).toContainText(
      en.arcadePage.unlock.cafe,
    );
    await expect(card(page, en.modes.numbers)).toContainText(
      en.arcadePage.unlock.train,
    );
    await expect(card(page, en.modes["typing-race"])).toContainText(
      en.arcadePage.unlock.market,
    );

    await expectHydrated(card(page, en.modes.numbers));
    await card(page, en.modes.numbers).click();
    await expect(page).toHaveURL("/story/train");

    await page.goto("/arcade/ticket-office");
    await expect(page).toHaveURL("/arcade");
  },
);

signedIn(
  "a cleared scene unlocks its game, and a best keeps a game open",
  async ({ page, signedIn: player }) => {
    const at = new Date();

    // The café scene cleared on EASY: every YOU line got through.
    await testDb.insert(schema.duel).values({
      id: randomUUID(),
      userId: player.id,
      packId: PACK,
      mode: "story",
      sceneId: "cafe",
      minigameId: STORY_GAME_IDS.easy,
      score: 0,
      stageReached: 99,
      rounds: 99,
      startedAt: at,
      endedAt: at,
    });
    await testDb.insert(schema.bestScore).values({
      userId: player.id,
      packId: PACK,
      minigameId: "typing-race",
      score: 31,
    });

    await page.goto("/arcade");
    await expect(card(page, en.modes.numbers)).toContainText(
      en.arcadePage.unlock.train,
    );
    // Open: a link to the game with its BEST, no longer a scene to clear.
    await expect(
      card(page, en.modes.listening).and(page.getByRole("link")),
    ).not.toContainText(en.arcadePage.unlock.cafe);
    await expect(card(page, en.modes["typing-race"])).toContainText("31");

    await page.goto("/arcade/dance-off");
    await expect(page.getByRole("button", { name: en.start })).toBeVisible();
  },
);
