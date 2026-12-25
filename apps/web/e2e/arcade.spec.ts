import { en } from "@fluency-arcade/core/i18n/en";
import { expect, type Locator, type Page } from "@playwright/test";

import { setChip } from "./fixtures/chips";
import { test } from "./fixtures/guest";
import { expectHydrated } from "./fixtures/hydration";
import { t } from "./fixtures/text";

/**
 * The ARCADE page (#823): every game as an equal card, Wordbies included,
 * opened from the hub; Single player's old addresses land on it.
 */

/** A game's card on the ARCADE page, which opens its ready screen. */
const card = (page: Page, name: string) =>
  page.getByRole("link", { name: new RegExp(name, "i") });

const GAMES = [
  en.wordbies.title,
  en.modes["typing-race"],
  en.modes.listening,
  en.modes.numbers,
  en.letterSoup.title,
  en.redPen.title,
  en.roadSigns.title,
];

test("the hub's ARCADE opens one list of every game", async ({ page }) => {
  await page.goto("/");
  const arcade = page.getByRole("link", { name: new RegExp(en.nav.arcade) });

  await expectHydrated(arcade);
  await arcade.click();
  await expect(page).toHaveURL("/arcade");
  await expect(page).toHaveTitle(new RegExp(`^${en.nav.arcadeTitle}`));

  for (const name of GAMES) {
    await expect(card(page, name)).toBeVisible();
  }

  // The practice games are played from practice, Daily and story mode.
  await expect(card(page, en.modes["word-strike"])).toHaveCount(0);

  await card(page, en.modes["typing-race"]).click();
  await expect(page).toHaveURL("/arcade/avalanche-run");
  await expect(page.getByRole("button", { name: en.start })).toBeVisible();
});

test("the spoken games show the headphones mark on their card and ready screen, the others don't (#1036)", async ({
  page,
}) => {
  const mark = (scope: Page | Locator) =>
    scope.getByRole("img", { name: en.arcadePage.needsSound });
  const spoken = {
    [en.wordbies.title]: ["/arcade/wordbies", false],
    [en.modes["typing-race"]]: ["/arcade/avalanche-run", false],
    [en.modes.listening]: ["/arcade/dance-off", true],
    [en.modes.numbers]: ["/arcade/ticket-office", true],
    [en.letterSoup.title]: ["/arcade/letter-soup", false],
    [en.redPen.title]: ["/arcade/red-pen", false],
    [en.roadSigns.title]: ["/arcade/road-signs", false],
  } as const;

  await page.goto("/arcade");

  for (const [name, [, shows]] of Object.entries(spoken)) {
    await expect(mark(card(page, name))).toHaveCount(shows ? 1 : 0);
  }

  for (const [url, shows] of Object.values(spoken)) {
    await page.goto(url);
    await expectHydrated(page.getByRole("button", { name: en.start }));
    await expect(mark(page)).toHaveCount(shows ? 1 : 0);
  }
});

test("Wordbies' card reads its difficulty and the language it is answered in, as its chips set them (#1252)", async ({
  page,
}) => {
  await page.goto("/arcade/wordbies");
  await setChip(page, en.difficulty.label, en.difficulty.names.hard);
  await setChip(page, en.readyChips.languageLabel, "ENGLISH");
  await page.goto("/arcade");
  await expect(card(page, en.wordbies.title)).toContainText("HARD · ENGLISH");
});

test("Single player's old addresses land on the ARCADE page", async ({
  page,
}) => {
  for (const path of ["/single-player", "/play", "/play?game=nope"]) {
    await page.goto(path);
    // A redirect keeps the query string, so `?game=nope` stays on.
    await expect(page).toHaveURL(/\/arcade(\?|$)/);
    await expect(card(page, en.wordbies.title)).toBeVisible();
  }
});

test("a game's old address lands on its own (#894)", async ({ page }) => {
  await page.goto("/wordbies");
  await expect(page).toHaveURL("/arcade/wordbies");
  await expect(page).toHaveTitle(new RegExp(`^${en.wordbies.title}`));

  await page.goto("/play?game=listening");
  await expect(page).toHaveURL(/^[^?]*\/arcade\/dance-off(\?|$)/);
  await expect(page.getByRole("button", { name: en.start })).toBeVisible();
});

test("a game's tab is titled by its name (#903)", async ({ page }) => {
  await page.goto("/arcade/dance-off");
  await expect(page).toHaveTitle(new RegExp(`^${en.modes.listening} · `));

  await page.goto("/arcade/word-strike");
  await expect(page).toHaveTitle(new RegExp(`^${en.modes["word-strike"]} · `));
});

test("an unknown game's address shows the 404 page", async ({ page }) => {
  await page.goto("/arcade/nope");
  await expect(
    page.getByRole("heading", { name: en.notFound.title }),
  ).toBeVisible();
});

test("a number key opens the game with that number", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "The number keys are for a keyboard.");
  await page.goto("/arcade");
  await expectHydrated(card(page, en.roadSigns.title));
  await page.keyboard.press("7");
  await expect(page).toHaveURL("/arcade/road-signs");
});

/** The space between the bottom of a game's answer row and the bottom of the window. */
const spaceBelow = (row: Locator) =>
  row.evaluate((el) => window.innerHeight - el.getBoundingClientRect().bottom);

/**
 * An answer row sits at the bottom of the window, under a scene that takes
 * the height left: only the strip's own padding and the board's edge are
 * below it, never an empty band (#840).
 */
async function expectAtBottom(page: Page, row: Locator) {
  await expect(row).toBeVisible();
  const height = await page.evaluate(() => window.innerHeight);

  await expect.poll(() => spaceBelow(row)).toBeLessThan(height * 0.15);
  await expect.poll(() => spaceBelow(row)).toBeGreaterThanOrEqual(0);
}

test("each arcade game's answer row sits at the bottom of the screen", async ({
  page,
}) => {
  // Dance-off's lowest row is its tiles, under the sentence box and its UNDO (#1305).
  await page.goto("/arcade/dance-off");
  await expectHydrated(page.getByRole("button", { name: en.start }));
  await page.getByRole("button", { name: en.start }).click();
  await expectAtBottom(
    page,
    page.getByRole("group", { name: en.sentence.tileRow }),
  );

  await page.goto("/arcade/wordbies");
  await expectAtBottom(
    page,
    page.getByRole("textbox", { name: en.inputLabel }),
  );

  // Avalanche run's answer row is its page of text.
  await page.goto("/arcade/avalanche-run");
  await expectHydrated(page.getByRole("button", { name: en.start }));
  await page.getByRole("button", { name: en.start }).click();
  await expectAtBottom(
    page,
    page.getByRole("group", { name: en.race.textLabel, exact: true }),
  );

  await page.goto("/arcade/ticket-office");
  await page.getByRole("button", { name: en.start }).click();
  const boxes = page.getByRole("main").getByRole("textbox");

  await expect(boxes.first()).toBeEditable();
  await expectAtBottom(page, boxes.last());
});

test.describe("with no voice for the language", () => {
  test.use({ voiceLang: "xx-XX" });

  test("Dance-off and Ticket office are dimmed with a note", async ({
    page,
  }) => {
    await page.goto("/arcade");
    await expect(
      page.getByText(t("arcadePage.noVoice", { language: "Spanish" })),
    ).toHaveCount(2);
    await expect(card(page, en.modes.listening)).toHaveCount(0);
    await expect(card(page, en.modes.numbers)).toHaveCount(0);
    await expect(card(page, en.modes["typing-race"])).toBeVisible();
  });
});
