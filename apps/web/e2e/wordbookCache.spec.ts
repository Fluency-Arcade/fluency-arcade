import { PRACTICE_MIN_MISSED, RULES } from "@fluency-arcade/core/config/game";
import { en } from "@fluency-arcade/core/i18n/en";
import { expect, type Page } from "@playwright/test";

import { answersTo } from "./fixtures/answers";
import {
  band,
  hearts,
  openCardFromHub,
  playToGameOver,
  prompt,
} from "./fixtures/duel";
import { seedHistory, WORDS, wrong } from "./fixtures/history";
import { expectHydrated } from "./fixtures/hydration";
import { test } from "./fixtures/signedIn";
import { openWordbook, wordbookReady, wordRow } from "./fixtures/wordbook";

/** The wrong answer the game gives: no other request carries it. */
const GIVEN = "qqqq";

/** Missed words, so the Wordbook has a list to wait on. */
const seedMissed = (userId: string) =>
  seedHistory(userId, [
    {
      daysAgo: 1,
      rounds: WORDS.slice(0, PRACTICE_MIN_MISSED).map((w) => wrong(w)),
    },
  ]);

/** The server action that carries GIVEN (the game's record), once it is in. */
const givenLands = (page: Page) =>
  page.waitForResponse(
    (r) =>
      r.request().method() === "POST" &&
      "next-action" in r.request().headers() &&
      (r.request().postData() ?? "").includes(GIVEN),
  );

/** The row of a word with `meaning` shows today's miss; the seeded ones were yesterday. */
async function expectMissShown(page: Page, meaning: string) {
  // Any word with that meaning: the prompt doesn't say which one it asked.
  const row = wordRow(
    page,
    answersTo(meaning).map((target) => `${target} ${meaning}`),
  );

  await expect(row).toContainText(en.wordbook.missedMeta);
  await expect(row).toContainText(en.days.today);
}

/** Requests for the Wordbook's page data (RSC), prefetches aside. */
function wordbookLoads(page: Page) {
  const loads: string[] = [];

  page.on("request", (r) => {
    const headers = r.headers();

    if (
      new URL(r.url()).pathname === "/wordbook" &&
      "rsc" in headers &&
      !("next-router-prefetch" in headers)
    ) {
      loads.push(r.url());
    }
  });

  return loads;
}

/** The top bar's BACK, to the hub. */
async function backToHub(page: Page) {
  const back = page.getByRole("link", { name: en.nav.backAria, exact: true });

  await expectHydrated(back);
  await back.click();
  await expect(page).toHaveURL("/");
}

/** STUDY on the hub, then study mode's WORDBOOK, once its rows have hydrated. */
async function study(page: Page) {
  const link = page.getByRole("link", { name: new RegExp(en.nav.study) });

  await expectHydrated(link);
  await link.click();
  await expect(page).toHaveURL("/study");

  const wordbook = page.getByRole("link", { name: en.study.wordbook });

  await expectHydrated(wordbook);
  await wordbook.click();
  await expect(page).toHaveURL("/wordbook");
  await wordbookReady(page);
}

/**
 * Going back to the Wordbook with no game in between shows the page the
 * browser's router keeps; a game recorded clears it, so the Wordbook then
 * shows the game's miss (#501).
 */
test("the Wordbook stays cached until a game records words", async ({
  page,
  signedIn,
}) => {
  // The Wordbook twice, then a whole game and an opened row: past 30s on CI.
  test.slow();
  await seedMissed(signedIn.id);
  await openWordbook(page);
  const loads = wordbookLoads(page);

  // Wordbook, the Single player doors page, back to the Wordbook.
  await backToHub(page);
  const single = page.getByRole("link", { name: new RegExp(en.nav.single) });

  await expectHydrated(single);
  await single.click();
  await expect(page).toHaveURL("/single-player");
  await backToHub(page);
  await study(page);
  expect(loads).toEqual([]);

  // A game with a miss, reached without a page load.
  await backToHub(page);
  await openCardFromHub(page, en.modes["word-strike"], en.title.play);
  await page.getByRole("button", { name: en.start }).click();
  const go = page.getByRole("button", { name: en.go });

  await expect(go).toBeEnabled();
  const meaning = await prompt(page).innerText();

  // The game's record, which carries the wrong answer, lands before the Wordbook opens.
  const recorded = givenLands(page);

  await page.getByRole("textbox", { name: en.inputLabel }).fill(GIVEN);
  await go.click();
  await expect(band(page, en.wrong)).toBeVisible();
  await expect(hearts(page, RULES.startHearts - 1)).toBeVisible();
  await playToGameOver(page, RULES.startHearts - 1);
  await recorded;
  await page.getByRole("link", { name: en.wordbook.gameOverLink }).click();
  await expect(page).toHaveURL("/wordbook");
  await expectMissShown(page, meaning);
});
