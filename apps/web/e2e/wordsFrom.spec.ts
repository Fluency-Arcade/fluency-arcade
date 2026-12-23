import { en } from "@fluency-arcade/core/i18n/en";
import { expect, type Page } from "@playwright/test";

import {
  chip,
  expectSetting,
  openSettings,
  settingRow,
} from "./fixtures/chips";
import { test as guest } from "./fixtures/guest";
import { right, seedHistory, WORDS } from "./fixtures/history";
import { expectHydrated } from "./fixtures/hydration";
import { test as signedIn } from "./fixtures/signedIn";

/**
 * WORDS FROM (#771): a signed-in player sets how much of a game comes from
 * their Wordbook, with a chip on the game's ready screen (#823), kept per
 * game. A guest has no Wordbook and no chip.
 */

/** A game's ready screen, its chips live. */
async function openReady(page: Page, url: string) {
  await page.goto(url);
  await expectHydrated(chip(page, en.difficulty.label));
}

guest("a guest has no WORDS FROM setting", async ({ page }) => {
  await openReady(page, "/arcade/dance-off");
  await openSettings(page);
  await expect(settingRow(page, en.listening.textLabel)).toBeVisible();
  await expect(settingRow(page, en.wordsFrom.label)).toHaveCount(0);
});

signedIn(
  "Avalanche run has no WORDS FROM, as it plays sentences only (#1218), and Dance-off keeps its own",
  async ({ page, signedIn: player }) => {
    // 40 Wordbook words: HALF before WORDS FROM is first changed (30 or more).
    await seedHistory(player.id, [
      { daysAgo: 1, rounds: WORDS.slice(0, 40).map(right) },
    ]);

    await openReady(page, "/arcade/avalanche-run");
    await openSettings(page);
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(settingRow(page, en.race.textLabel)).toHaveCount(0);
    await expect(settingRow(page, en.wordsFrom.label)).toHaveCount(0);

    await openReady(page, "/arcade/dance-off");
    await expectSetting(page, en.wordsFrom.label, en.wordsFrom.steps.half);
  },
);

signedIn(
  "START waits for the Wordbook, so a quick START keeps WORDS FROM",
  async ({ page, signedIn: player }) => {
    await seedHistory(player.id, [
      { daysAgo: 1, rounds: WORDS.slice(0, 40).map(right) },
    ]);
    let release = () => {};
    const held = new Promise<void>((resolve) => {
      release = resolve;
    });

    await page.route("**/api/packs/*/wordbook", async (route) => {
      await held;
      await route.continue();
    });
    await openReady(page, "/arcade/dance-off");
    const start = page.getByRole("button", { name: en.start });

    await expect(start).toBeDisabled();
    release();
    await expect(start).toBeEnabled();
    await expectSetting(page, en.wordsFrom.label, en.wordsFrom.steps.half);
  },
);
