import { RULES } from "@fluency-arcade/core/config/game";
import { en } from "@fluency-arcade/core/i18n/en";
import { expect, type Page } from "@playwright/test";

import { answersTo } from "./fixtures/answers";
import { band, hearts, playToGameOver, prompt } from "./fixtures/duel";
import { expectHydrated } from "./fixtures/hydration";
import { choosePractice, seedPractice } from "./fixtures/practice";
import { accountChip, test } from "./fixtures/signedIn";
import { openWordbook, wordbookReady, wordRow } from "./fixtures/wordbook";

/** The wrong answer the game gives: no other request carries it. */
const GIVEN = "qqqq";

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

/** The top bar's BACK, to `to`: the hub, or the study hub from the Wordbook. */
async function backToHub(page: Page, to = "/") {
  const back = page.getByRole("link", { name: en.nav.backAria, exact: true });

  await expectHydrated(back);
  await back.click();
  await expect(page).toHaveURL(to);

  if (to === "/") {
    // The loaded hub, not its loading state: a card tapped as one replaces the other is lost (#1272).
    await expect(accountChip(page)).toBeVisible();
  }
}

/** STUDY on the hub, then the study hub's WORDBOOK, once the Wordbook is ready. */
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
  await seedPractice(signedIn.id, "word-strike");
  await openWordbook(page);
  const loads = wordbookLoads(page);

  // Wordbook, the ARCADE page, back to the Wordbook.
  await backToHub(page, "/study");
  await backToHub(page);
  const arcade = page.getByRole("link", { name: new RegExp(en.nav.arcade) });

  await expectHydrated(arcade);
  await arcade.click();
  await expect(page).toHaveURL("/arcade");
  await backToHub(page);
  await study(page);
  expect(loads).toEqual([]);

  // A practice duel with a miss, reached without a page load.
  await backToHub(page, "/study");
  await backToHub(page);
  await choosePractice(page, "word-strike");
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
