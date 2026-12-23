import { fullSentence } from "@fluency-arcade/core/game/minigames/sentence-building/sentenceBuildingRounds";
import {
  offeredTopics,
  topicGaps,
} from "@fluency-arcade/core/game/minigames/shared/topicWords";
import { en } from "@fluency-arcade/core/i18n/en";
import { loadPack } from "@fluency-arcade/core/packs/index";
import { expect, type Page } from "@playwright/test";

import {
  chip,
  closeSettings,
  openSettings,
  settingsChip,
} from "./fixtures/chips";
import { test } from "./fixtures/guest";
import { expectHydrated } from "./fixtures/hydration";

/**
 * TOPIC (#593): a word game's SETTINGS pop-up picks ALL or one topic the
 * pack has tagged words for, and the game then plays only that topic's
 * words; with sentences, one it has tagged gap sentences for (#1004), as
 * Avalanche run, which plays sentences only (#1218).
 * Grammar points are never topics (#1099).
 */

/** The TOPIC menu in the open SETTINGS pop-up. */
const topicMenu = (page: Page) =>
  page.getByRole("dialog").getByRole("combobox", { name: en.topics.label });

/** Each word of the run's text: every one is its own span. */
const raceText = (page: Page) =>
  page
    .locator("label")
    .filter({ hasText: en.race.textLabel })
    .locator("[lang='ko'] > span");

/** Avalanche run's ready screen, its chips live. */
async function openRace(page: Page) {
  await page.goto("/arcade/avalanche-run");
  await expectHydrated(chip(page, en.difficulty.label));
}

test.describe("Korean", () => {
  test.use({ guestPack: "ko-en", voiceLang: "ko-KR" });

  test.beforeEach(async ({ page }) => {
    // The one-time keyboard tip already seen, so START goes straight to play.
    await page.addInitScript(() => {
      localStorage.setItem("keyboardTip.ko", "1");
    });
  });

  test("a guest's Avalanche run on FOOD AND DRINK offers topics only, deals only food sentences, and the topic is remembered", async ({
    page,
  }) => {
    const pack = await loadPack("ko-en");
    // A sentence is typed word by word, its gap filled, split at any space.
    const food = new Set(
      topicGaps(pack, "food").flatMap((g) => fullSentence(g).split(/\s+/u)),
    );

    await openRace(page);
    await openSettings(page);
    await expect(topicMenu(page)).toBeEnabled();
    await expect(topicMenu(page)).toHaveValue("all");
    // ALL and the topics with sentences only: no grammar point (#1099).
    await expect(topicMenu(page).getByRole("option")).toHaveCount(
      1 + offeredTopics(pack, "sentences").length,
    );
    await topicMenu(page).selectOption({ label: en.topics.names.food });
    await closeSettings(page);
    await page.getByRole("button", { name: en.start }).click();

    const text = raceText(page);

    await expect(text.first()).toBeVisible();

    for (const word of await text.allInnerTexts()) {
      expect(food).toContain(word);
    }

    await openRace(page);
    await openSettings(page);
    await expect(topicMenu(page)).toHaveValue("food");
  });
});

test.describe("Spanish, with no gap sentence topics yet", () => {
  test.use({ guestPack: "es-en", voiceLang: "es-ES" });

  test("Avalanche run has no TOPIC, so no SETTINGS, and Dance-off keeps its WORDS one (#1218)", async ({
    page,
    isMobile,
  }) => {
    await openRace(page);
    await expect(page.getByRole("button", { name: en.start })).toBeVisible();
    await expect(settingsChip(page)).toHaveCount(0);

    if (!isMobile) {
      // Key 2 opens nothing with no SETTINGS.
      await page.keyboard.press("2");
      await expect(page.getByRole("dialog")).toHaveCount(0);
    }

    await page.goto("/arcade/dance-off");
    await openSettings(page);
    await expect(topicMenu(page)).toBeEnabled();
  });
});
