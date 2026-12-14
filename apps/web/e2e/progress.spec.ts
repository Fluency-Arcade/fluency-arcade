import { PRACTICE_MIN_MISSED, RULES } from "@fluency-arcade/core/config/game";
import { HAS_CONTENT } from "@fluency-arcade/core/game/minigames/shared/content";
import type { MinigameId } from "@fluency-arcade/core/game/minigames/shared/ids";
import { en } from "@fluency-arcade/core/i18n/en";
import meta from "@fluency-arcade/core/packs/es-en/meta.json";
import { expect } from "@playwright/test";

import { meaningsOf } from "./fixtures/answers";
import {
  fastForwardTo,
  hearts,
  playToGameOver,
  prompt,
  startDuel,
} from "./fixtures/duel";
import { seedHistory, WORDS, wrong } from "./fixtures/history";
import { expectHydrated } from "./fixtures/hydration";
import { test } from "./fixtures/signedIn";
import { t } from "./fixtures/text";
import { duePractise, openWordbook, wordRow } from "./fixtures/wordbook";

test("a game's misses go into the Wordbook", async ({ page, isMobile }) => {
  test.slow(
    isMobile,
    "A whole game, then the Wordbook and an opened row: past 30s on a CI phone",
  );
  const options = page
    .getByRole("group", { name: en.listening.meaningsLabel })
    .getByRole("button");

  await startDuel(page, en.modes.listening);
  await expect(options.first()).toBeEnabled();

  // The word the fake voice said, and a meaning that isn't its own.
  const word = await page.evaluate(() =>
    "e2eSpoken" in window && Array.isArray(window.e2eSpoken)
      ? String(window.e2eSpoken.at(-1))
      : "",
  );
  const meanings = meaningsOf(word);
  const names = await options.allInnerTexts();
  const wrongPick = names.findIndex(
    (name) => !meanings.some((m) => name.endsWith(m)),
  );

  await options.nth(wrongPick).click();
  await expect(hearts(page, RULES.startHearts - 1)).toBeVisible();
  await playToGameOver(page, RULES.startHearts - 1);

  await page.getByRole("link", { name: en.wordbook.gameOverLink }).click();

  // Any of the word's meanings: the row names the word and one of them.
  const row = wordRow(
    page,
    meanings.map((meaning) => `${word} ${meaning}`),
  );

  await expect(row).toContainText(en.wordbook.missedMeta);
  await row.click();
  await expect(page.getByText(en.wordbook.card.howWell)).toBeVisible();
});

// The countdown is run down with the clock, never waited out (#631). STUDY to
// the Wordbook is in wordbookCache.spec.ts.
test("FOCUS TODAY's PRACTISE practises the DUE items", async ({
  page,
  signedIn,
}) => {
  const missed = WORDS.slice(0, PRACTICE_MIN_MISSED);

  await seedHistory(signedIn.id, [
    { daysAgo: 1, rounds: missed.map((w) => wrong(w)) },
  ]);
  await openWordbook(page);
  await duePractise(page, missed.length).click();
  await page.getByRole("button", { name: en.start }).click();

  await expect(page.getByText(en.practice.tag)).toBeVisible();
  await fastForwardTo(page, prompt(page));
  expect(missed.flatMap((w) => w.base)).toContain(
    await prompt(page).innerText(),
  );
});

// Every minigame played, so the missed words are Stik's only hub tip that
// applies, whatever the day's rotation.
test("the practice chooser says why a way with too few misses is locked", async ({
  page,
  signedIn,
}) => {
  const missed = WORDS.slice(0, 3);
  const others = (Object.keys(HAS_CONTENT) as MinigameId[]).filter(
    (id) => id !== "word-strike",
  );

  await seedHistory(signedIn.id, [
    ...others.map((minigameId) => ({ daysAgo: 1, rounds: [], minigameId })),
    { daysAgo: 1, rounds: missed.map((w) => wrong(w)) },
  ]);
  await page.goto("/");
  const practise = page.getByRole("button", { name: en.practice.button });

  await expectHydrated(practise);
  await practise.click();

  const chooser = page.getByRole("dialog", { name: en.practice.chooserTitle });
  const locked = chooser.getByRole("button", {
    name: t("practice.wayOffAria", {
      way: t("practice.directionWay", {
        from: meta.base.name,
        to: meta.target.name,
      }),
      n: missed.length,
      need: PRACTICE_MIN_MISSED,
    }),
  });

  await expect(locked).toBeDisabled();
  await expect(locked).toContainText(
    t("practice.tooFew", { n: PRACTICE_MIN_MISSED }),
  );
});
