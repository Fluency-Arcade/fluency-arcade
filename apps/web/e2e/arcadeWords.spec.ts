import { racePool } from "@fluency-arcade/core/game/minigames/typing-race/raceText";
import { en } from "@fluency-arcade/core/i18n/en";
import { loadPack } from "@fluency-arcade/core/packs/index";
import { expect, type Page } from "@playwright/test";

import {
  chip,
  openSettings,
  setChip,
  settingRow,
  settingsChip,
} from "./fixtures/chips";
import { test as guest } from "./fixtures/guest";
import { right, seedHistory, WORDS } from "./fixtures/history";
import { expectHydrated } from "./fixtures/hydration";
import { test as signedIn } from "./fixtures/signedIn";

/**
 * The arcade's words (#1247): difficulty no longer picks them, so no arcade
 * game has TOPIC or WORDS FROM, and Avalanche run has no SETTINGS. A guest
 * deals the pack's tier 1 words; an account's START waits for its Wordbook.
 */

/** A game's ready screen, its chips live. */
async function openReady(page: Page, url: string) {
  await page.goto(url);
  await expectHydrated(chip(page, en.difficulty.label));
}

/** The open SETTINGS pop-up's rows, by name. */
const rowNames = (page: Page) =>
  page
    .getByRole("dialog")
    .getByRole("radiogroup")
    .evaluateAll((rows) => rows.map((row) => row.getAttribute("aria-label")));

guest.describe("Korean", () => {
  guest.use({ guestPack: "ko-en", voiceLang: "ko-KR" });

  guest.beforeEach(async ({ page }) => {
    // The one-time keyboard tip already seen, so START goes straight to play.
    await page.addInitScript(() => {
      localStorage.setItem("keyboardTip.ko", "1");
    });
  });

  guest(
    "a guest's Avalanche run has no SETTINGS and deals its difficulty's sentences testing tier 1 items",
    async ({ page, isMobile }) => {
      const pack = await loadPack("ko-en");

      for (const difficulty of ["easy", "hard"] as const) {
        // A sentence is typed word by word, split at any space (#1249: the difficulty's length group).
        const dealt = new Set(
          racePool(pack, {
            difficulty,
            arcade: { book: null, level: 1 },
          }).flatMap((piece) => piece.words),
        );

        await openReady(page, "/arcade/avalanche-run");
        await expect(settingsChip(page)).toHaveCount(0);

        if (!isMobile) {
          // Key 2 opens nothing with no SETTINGS.
          await page.keyboard.press("2");
          await expect(page.getByRole("dialog")).toHaveCount(0);
        }

        await setChip(
          page,
          en.difficulty.label,
          en.difficulty.names[difficulty],
        );
        await page.getByRole("button", { name: en.start }).click();

        const text = page
          .locator("label")
          .filter({ hasText: en.race.textLabel })
          .locator("[lang='ko'] > span");

        await expect(text.first()).toBeVisible();

        for (const word of await text.allInnerTexts()) {
          expect(dealt).toContain(word);
        }
      }
    },
  );

  guest(
    "Dance-off has no SETTINGS, and Wordbies' SETTINGS have no TOPIC",
    async ({ page }) => {
      // Dance-off is played by its difficulty (#1250).
      await openReady(page, "/arcade/dance-off");
      await expect(settingsChip(page)).toHaveCount(0);

      await openReady(page, "/arcade/wordbies");
      await openSettings(page);
      expect(await rowNames(page)).toEqual([
        en.readyChips.directionLabel,
        en.readyChips.answerByLabel,
      ]);
      await expect(settingRow(page, en.topics.label)).toHaveCount(0);
    },
  );
});

signedIn(
  "an account's START waits for its Wordbook, in Dance-off and Avalanche run",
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

    for (const url of ["/arcade/dance-off", "/arcade/avalanche-run"]) {
      await openReady(page, url);
      await expect(page.getByRole("button", { name: en.start })).toBeDisabled();
    }

    release();
    await expect(page.getByRole("button", { name: en.start })).toBeEnabled();
  },
);
