import { en } from "@fluency-arcade/core/i18n/en";
import { withoutClarifier } from "@fluency-arcade/core/lib/matching";
import { expect, type Page } from "@playwright/test";

import { LANGS } from "./fixtures/answers";
import { chip, chipName } from "./fixtures/chips";
import { test as guest } from "./fixtures/guest";
import { right, seedHistory, WORDS } from "./fixtures/history";
import { expectHydrated } from "./fixtures/hydration";
import { test as signedIn } from "./fixtures/signedIn";

/**
 * WORDS FROM (#771): a signed-in player sets how much of a game comes from
 * their Wordbook, with a chip on the game's ready screen (#823), kept per
 * game. A guest has no Wordbook and no chip.
 */

const wordsFrom = (page: Page) => chip(page, en.wordsFrom.label);

/** Avalanche run's ready screen, its chips live. */
async function openRace(page: Page) {
  await page.goto("/play?game=typing-race");
  await expectHydrated(chip(page, en.difficulty.label));
}

guest("a guest has no WORDS FROM chip", async ({ page }) => {
  await openRace(page);
  await expect(chip(page, en.difficulty.label)).toBeVisible();
  await expect(wordsFrom(page)).toHaveCount(0);
});

signedIn(
  "ALL WORDBOOK deals Avalanche run only words from the Wordbook, and Dance-off keeps its own",
  async ({ page, signedIn: player }) => {
    // 40 Wordbook words: HALF before WORDS FROM is first changed (30 or more).
    const book = WORDS.slice(0, 40);

    await seedHistory(player.id, [{ daysAgo: 1, rounds: book.map(right) }]);
    // Typing race types each word of a target, split at any space.
    const typed = new Set(
      book.flatMap((w) => withoutClarifier(w.target).split(/\s+/u)),
    );

    await openRace(page);
    await expect(wordsFrom(page)).toHaveAccessibleName(
      chipName(en.wordsFrom.label, en.wordsFrom.steps.half),
    );
    // HALF steps on to 75%, then ALL WORDBOOK.
    await wordsFrom(page).click();
    await wordsFrom(page).click();
    await expect(wordsFrom(page)).toHaveAccessibleName(
      chipName(en.wordsFrom.label, en.wordsFrom.steps.allWordbook),
    );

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

    // Dance-off's WORDS FROM is its own: still HALF.
    await page.goto("/play?game=listening");
    await expect(wordsFrom(page)).toHaveAccessibleName(
      chipName(en.wordsFrom.label, en.wordsFrom.steps.half),
    );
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
    await openRace(page);
    const start = page.getByRole("button", { name: en.start });

    await expect(start).toBeDisabled();
    release();
    await expect(start).toBeEnabled();
    await expect(wordsFrom(page)).toHaveAccessibleName(
      chipName(en.wordsFrom.label, en.wordsFrom.steps.half),
    );
  },
);
