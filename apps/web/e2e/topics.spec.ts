import { fullSentence } from "@fluency-arcade/core/game/minigames/sentence-building/sentenceBuildingRounds";
import {
  offeredTopics,
  topicGaps,
  topicWords,
} from "@fluency-arcade/core/game/minigames/shared/topicWords";
import { en } from "@fluency-arcade/core/i18n/en";
import { withoutClarifier } from "@fluency-arcade/core/lib/matching";
import { loadPack } from "@fluency-arcade/core/packs/index";
import { expect, type Page } from "@playwright/test";

import {
  chip,
  closeSettings,
  openSettings,
  settingValue,
} from "./fixtures/chips";
import { test } from "./fixtures/guest";
import { expectHydrated } from "./fixtures/hydration";

/**
 * TOPIC (#593): a word game's SETTINGS pop-up picks ALL or one topic the
 * pack has tagged words for, and the game then plays only that topic's
 * words; with SENTENCES, one it has tagged gap sentences for (#1004).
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

    // Every word of the text is a food word's.
    const text = raceText(page);

    await expect(text.first()).toBeVisible();

    for (const word of await text.allInnerTexts()) {
      expect(food).toContain(word);
    }

    await openRace(page);
    await openSettings(page);
    await expect(topicMenu(page)).toHaveValue("food");
  });

  test("a guest's Avalanche run on SENTENCES and FOOD AND DRINK offers topics only, deals only food sentences, and WORDS keeps its own topic", async ({
    page,
  }) => {
    const pack = await loadPack("ko-en");
    // A sentence is typed word by word, its gap filled, split at any space.
    const food = new Set(
      topicGaps(pack, "food").flatMap((g) => fullSentence(g).split(/\s+/u)),
    );

    await openRace(page);
    await openSettings(page);
    await settingValue(
      page,
      en.race.textLabel,
      en.race.texts.sentences,
    ).click();
    await expect(topicMenu(page)).toBeEnabled();
    await expect(topicMenu(page)).toHaveValue("all");
    // ALL and the topics only: no grammar point (#1099).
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
    await settingValue(page, en.race.textLabel, en.race.texts.words).click();
    await expect(topicMenu(page)).toHaveValue("all");
  });
});

test.describe("Spanish, with no gap sentence topics yet", () => {
  test.use({ guestPack: "es-en", voiceLang: "es-ES" });

  test("SENTENCES greys the row at ALL with no grammar points, and WORDS brings the topic back", async ({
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
    await expect(topicMenu(page).getByRole("option")).toHaveCount(1);

    await settingValue(page, en.race.textLabel, en.race.texts.words).click();
    await expect(topicMenu(page)).toBeEnabled();
    await expect(topicMenu(page)).toHaveValue("travel");
  });
});
