import { en } from "@fluency-arcade/core/i18n/en";
import { expect, type Page } from "@playwright/test";

import { fastForwardTo, gameOver } from "./fixtures/duel";
import { test as guest } from "./fixtures/guest";
import { WORDS } from "./fixtures/history";
import { expectHydrated } from "./fixtures/hydration";
import { test as signedIn } from "./fixtures/signedIn";
import { t } from "./fixtures/text";
import { test as unlocked } from "./fixtures/unlocked";

/**
 * STUDY MISSED (#925): a game over with misses opens study mode on just
 * those words, as MISSED's deck named for the game; DAILY DONE's is in
 * `daily.spec.ts`. A guest finds the deck
 * locked behind the sign-in ask; an account studies it.
 */

const missedDeck = (page: Page) =>
  page.getByRole("region", { name: en.study.sets.missed, exact: true });

const studyMissed = (page: Page) =>
  page.getByRole("link", { name: /^STUDY MISSED \(\d+\)$/ });

guest(
  "a Wordbies run's misses: STUDY MISSED opens MISSED's deck, locked for a guest",
  async ({ page }) => {
    await page.goto("/arcade/wordbies");
    const start = page.getByRole("button", { name: en.start });

    await expectHydrated(start);
    await start.click();

    // No answers: every Wordbie walks through to Stik.
    await fastForwardTo(page, gameOver(page));
    const link = studyMissed(page);

    await expect(link).toBeVisible();
    await link.click();
    await expect(page).toHaveURL(/\/study\?missed=.+&from=wordbies$/);

    const deck = missedDeck(page);

    await expect(deck).toContainText(en.study.guestMissed);
    await expect(deck).toContainText(en.study.signInToStudy);
  },
);

unlocked("a run with no misses shows no STUDY MISSED", async ({ page }) => {
  await page.goto("/arcade/avalanche-run");
  const start = page.getByRole("button", { name: en.start });

  await expectHydrated(start);
  await start.click();

  // Nothing typed: the clock runs out, or the snow catches Stik, with no word missed.
  const over = page
    .getByRole("status")
    .filter({ hasText: new RegExp(`${en.gameOver}|${en.race.timesUp}`) });

  await fastForwardTo(page, over);
  await expect(over.getByRole("button", { name: en.start })).toBeVisible();
  await expect(studyMissed(page)).toHaveCount(0);
});

guest(
  "a link with no word the pack has opens study mode without MISSED's deck",
  async ({ page }) => {
    await page.goto("/study?missed=nope.nope&from=avalanche-run");
    await expectHydrated(
      page.getByRole("link", { name: new RegExp(en.study.wordbook) }),
    );
    await expect(missedDeck(page)).toHaveCount(0);
  },
);

signedIn(
  "an account studies the missed words as flashcards, named for the game",
  async ({ page }) => {
    const missed = WORDS.slice(0, 3).map((w) => w.id);

    await page.goto(`/study?missed=${missed.join(",")}&from=avalanche-run`);
    const deck = missedDeck(page);
    const study = deck.getByRole("button", {
      name: new RegExp(t("study.studyCount", { n: 3 })),
    });

    await expect(deck).toContainText(t("study.missedWords", { n: 3 }));
    await expect(deck).toContainText(
      t("study.missedIn", { game: en.modes["typing-race"] }).toUpperCase(),
    );
    await expectHydrated(study);
    await study.click();

    await expect(
      page.getByText(
        t("study.sessionTitle", {
          set: t("study.missedIn", {
            game: en.modes["typing-race"],
          }).toUpperCase(),
        }),
      ),
    ).toBeVisible();
    await expect(
      page.getByRole("img", { name: t("study.countAria", { n: 1, total: 3 }) }),
    ).toBeVisible();
  },
);
