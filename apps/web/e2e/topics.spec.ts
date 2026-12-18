import { topicWords } from "@fluency-arcade/core/game/minigames/shared/topicWords";
import { en } from "@fluency-arcade/core/i18n/en";
import { withoutClarifier } from "@fluency-arcade/core/lib/matching";
import { loadPack } from "@fluency-arcade/core/packs/index";
import { expect, type Page } from "@playwright/test";

import {
  chip,
  closeSettings,
  openSettings,
  settingRow,
  settingValue,
} from "./fixtures/chips";
import { test } from "./fixtures/guest";
import { expectHydrated } from "./fixtures/hydration";

/**
 * TOPIC (#593): a word game's SETTINGS pop-up picks ALL or one topic the
 * pack has tagged words for, and the game then plays only that topic's
 * words. Korean is tagged; a pack with no tags has no TOPIC row.
 */

/** The TOPIC menu in the open SETTINGS pop-up. */
const topicMenu = (page: Page) =>
  page.getByRole("dialog").getByRole("combobox", { name: en.topics.label });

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

  test("a guest's Avalanche run on FOOD AND DRINK deals only food words, and the topic is remembered", async ({
    page,
  }) => {
    const pack = await loadPack("ko-en");
    // Avalanche run types each word of a target, split at any space.
    const food = new Set(
      topicWords(pack, "food").flatMap((w) =>
        withoutClarifier(w.target).split(/\s+/u),
      ),
    );

    await openRace(page);
    await openSettings(page);
    await expect(topicMenu(page)).toHaveValue("all");
    await topicMenu(page).selectOption({ label: en.topics.names.food });
    await closeSettings(page);
    await page.getByRole("button", { name: en.start }).click();

    // Each word of the text is its own span; every one is a food word's.
    const text = page
      .locator("label")
      .filter({ hasText: en.race.textLabel })
      .locator("[lang='ko'] > span");

    await expect(text.first()).toBeVisible();

    for (const word of await text.allInnerTexts()) {
      expect(food).toContain(word);
    }

    await openRace(page);
    await openSettings(page);
    await expect(topicMenu(page)).toHaveValue("food");
  });

  test("SENTENCES greys TOPIC at ALL, and WORDS brings the topic back", async ({
    page,
  }) => {
    await openRace(page);
    await openSettings(page);
    await topicMenu(page).selectOption({ label: en.topics.names.travel });
    await settingValue(
      page,
      en.race.textLabel,
      en.race.texts.sentences,
    ).click();
    await expect(topicMenu(page)).toBeDisabled();
    await expect(topicMenu(page)).toHaveValue("all");

    await settingValue(page, en.race.textLabel, en.race.texts.words).click();
    await expect(topicMenu(page)).toBeEnabled();
    await expect(topicMenu(page)).toHaveValue("travel");
  });
});

test("a pack with no topics has no TOPIC row", async ({ page }) => {
  await openRace(page);
  await openSettings(page);
  await expect(settingRow(page, en.race.textLabel)).toBeVisible();
  await expect(topicMenu(page)).toHaveCount(0);
});
