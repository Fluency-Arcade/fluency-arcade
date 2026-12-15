import { en } from "@fluency-arcade/core/i18n/en";
import { withoutClarifier } from "@fluency-arcade/core/lib/matching";
import { expect, type Page } from "@playwright/test";

import { LANGS } from "./fixtures/answers";
import { test as guest } from "./fixtures/guest";
import { right, seedHistory, WORDS } from "./fixtures/history";
import { expectHydrated } from "./fixtures/hydration";
import { test as signedIn } from "./fixtures/signedIn";

/**
 * WORDS FROM (#771): a signed-in player sets how much of Typing race and
 * Listening comes from their Wordbook. A guest has no Wordbook and no slider.
 */

const slider = (page: Page) =>
  page.getByRole("slider", { name: en.wordsFrom.label });

/** The Single player area at its first card, Typing race, ready to play. */
async function openArea(page: Page) {
  await page.goto("/play");
  await expect(
    page.getByRole("status").filter({ hasText: en.nav.loading }),
  ).toHaveCount(0);
  await expectHydrated(
    page
      .getByRole("region", { name: en.modes["typing-race"] })
      .getByRole("button", { name: en.title.play }),
  );
}

/** On a phone or tablet the settings sit in the SETTINGS dialog. */
async function openSettings(page: Page, isMobile: boolean) {
  if (isMobile) {
    await page
      .getByRole("button", { name: new RegExp(en.title.settings) })
      .click();
    await expect(page.getByRole("dialog")).toBeVisible();
  }
}

guest("a guest has no WORDS FROM slider", async ({ page, isMobile }) => {
  await openArea(page);
  await openSettings(page, isMobile);
  await expect(
    page.getByRole("radiogroup", { name: en.difficulty.label }),
  ).toBeVisible();
  await expect(slider(page)).toHaveCount(0);
});

signedIn(
  "ALL WORDBOOK deals Typing race only words from the Wordbook",
  async ({ page, isMobile, signedIn: player }) => {
    // 40 Wordbook words: HALF before the slider is first moved (30 or more).
    const book = WORDS.slice(0, 40);

    await seedHistory(player.id, [{ daysAgo: 1, rounds: book.map(right) }]);
    // Typing race types each word of a target, split at any space.
    const typed = new Set(
      book.flatMap((w) => withoutClarifier(w.target).split(/\s+/u)),
    );

    await openArea(page);
    await openSettings(page, isMobile);
    await expect(slider(page)).toHaveAttribute(
      "aria-valuetext",
      en.wordsFrom.steps.half,
    );
    await slider(page).focus();
    await page.keyboard.press("End");
    await expect(slider(page)).toHaveAttribute(
      "aria-valuetext",
      en.wordsFrom.steps.allWordbook,
    );

    if (isMobile) {
      await page.keyboard.press("Escape");
      await expect(page.getByRole("dialog")).toBeHidden();
    }

    await page
      .getByRole("region", { name: en.modes["typing-race"] })
      .getByRole("button", { name: en.title.play })
      .click();
    await page.getByRole("button", { name: en.start }).click();

    // Each word of the text is its own span; every one is a Wordbook word's.
    const text = page
      .locator("label")
      .filter({ hasText: en.race.textLabel })
      .locator(`[lang='${LANGS.target}'] > span`);

    await expect(text.first()).toBeVisible();

    for (const word of await text.allInnerTexts()) {
      expect(typed).toContain(word);
    }
  },
);
