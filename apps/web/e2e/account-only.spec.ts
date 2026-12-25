import { sceneWordIds } from "@fluency-arcade/core/features/story/scenes";
import { sessionSize } from "@fluency-arcade/core/features/study/studyOptions";
import { en } from "@fluency-arcade/core/i18n/en";
import scenesJson from "@fluency-arcade/core/packs/es-en/scenes.json";
import { scenesSchema } from "@fluency-arcade/core/packs/schema";
import { expect, type Locator, type Page } from "@playwright/test";

import { test } from "./fixtures/guest";
import { WORDS } from "./fixtures/history";
import { expectHydrated } from "./fixtures/hydration";
import { openStudy, option } from "./fixtures/study";

/**
 * The daily challenge, the Wordbook and study mode keep an account's history
 * (ADR 0008): a guest's DAILY card is locked, and the Wordbook and study mode
 * ask a guest to sign in. Playing them signed in is covered by the account
 * journeys.
 */

const signInDialog = (page: Page) =>
  page.getByRole("dialog", { name: en.account.panelTitle });

/** A guest's locked hub card, announced as a link that is unavailable. */
const lockedCard = (page: Page, name: string) =>
  page.getByRole("link", { name, exact: true });

/** Study mode's one SIGN IN, in START's place. */
const studySignIn = (page: Page) =>
  page
    .getByRole("main")
    .getByRole("button", { name: en.account.signIn, exact: true });

/** STUDY YOUR WORDS where it shows: YOUR SESSION, or on a phone or with a known deck under the rows. */
const guestAsk = (page: Page) =>
  page
    .getByRole("heading", { name: en.study.guestTitle })
    .locator("visible=true");

/** Scrolled to the end, the pinned SIGN IN is on screen and covers none of the sign-in ask: under it on a phone, beside it on a desktop. */
async function expectUncovered(page: Page) {
  await page.evaluate(() =>
    window.scrollTo(0, document.documentElement.scrollHeight),
  );
  await expect(studySignIn(page)).toBeInViewport();
  const ask = await guestAsk(page).locator("..").boundingBox();
  const button = await studySignIn(page).boundingBox();

  const apart =
    ask !== null &&
    button !== null &&
    (ask.y + ask.height <= button.y ||
      button.y + button.height <= ask.y ||
      ask.x + ask.width <= button.x ||
      button.x + button.width <= ask.x);

  expect(apart).toBe(true);
}

/** `button` opens the sign-in dialog, and KEEP PLAYING AS A GUEST closes it. */
async function expectSignInOffer(page: Page, button: Locator) {
  await expectHydrated(button);
  await button.click();
  await expect(signInDialog(page)).toBeVisible();
  await signInDialog(page)
    .getByRole("button", { name: en.account.keepGuest })
    .click();
  await expect(signInDialog(page)).toBeHidden();
}

test("a guest's DAILY card is locked, and M opens nothing", async ({
  page,
}) => {
  await page.goto("/");
  const card = lockedCard(page, en.daily.tag);

  await expectHydrated(card);
  await expect(card).toBeDisabled();
  await expect(card).not.toHaveAttribute("href");
  await card.click({ force: true });
  // M opened the Multiplayer page before it was removed (#766).
  await page.keyboard.press("m");
  await expect(signInDialog(page)).toBeHidden();
  await expect(page).toHaveURL("/");
});

test("old Multiplayer, Versus and Arena links land on the hub (#766)", async ({
  page,
}) => {
  const arcade = page.getByRole("link", { name: new RegExp(en.nav.arcade) });

  for (const path of [
    "/multiplayer",
    "/versus",
    "/versus/BKTR",
    "/arena",
    "/arena/00000000-0000-4000-8000-000000000000",
  ]) {
    await page.goto(path);
    await expect(page).toHaveURL("/");
    await expect(arcade).toBeVisible();
  }
});

test("an old leaderboard link lands on the ARCADE page (#767, #823)", async ({
  page,
}) => {
  await page.goto("/leaderboard");
  await expect(page).toHaveURL("/arcade");
  await expect(
    page.getByRole("link", { name: new RegExp(en.modes["typing-race"], "i") }),
  ).toBeVisible();
});

const wordbookPrompt = (page: Page) =>
  page.getByRole("main").getByText(en.wordbook.guestTitle);

test("the daily challenge sends a guest back to the hub", async ({ page }) => {
  await page.goto("/daily");
  await expect(page).toHaveURL("/");
  await expect(lockedCard(page, en.daily.tag)).toBeVisible();
});

test("the study hub's STUDY opens study mode, which asks a guest to sign in and has no Anki export", async ({
  page,
}) => {
  const study = page.getByRole("link", { name: new RegExp(en.nav.study) });

  await page.goto("/");
  await expectHydrated(study);
  await study.click();
  await expect(page).toHaveURL("/study");
  await page.getByRole("link", { name: en.nav.study, exact: true }).click();
  await expect(page).toHaveURL("/study/session");
  await expect(guestAsk(page)).toBeVisible();
  await expect(studySignIn(page)).toHaveCount(1);
  await expect(
    page.getByRole("button", { name: en.study.ankiExport }),
  ).toHaveCount(0);
  await expectSignInOffer(page, studySignIn(page));
});

test("study mode from the hub: YOUR SESSION holds the sign-in ask, and SIGN IN covers nothing", async ({
  page,
}) => {
  await openStudy(page);
  const session = page.getByRole("region", { name: en.study.board.session });

  await expect(guestAsk(page)).toBeVisible();
  await expect(session).not.toContainText("–");
  await expectUncovered(page);
  await expectSignInOffer(page, studySignIn(page));
});

test("study mode from ONE LETTER OFF's link shows a guest no such deck, and still asks to sign in", async ({
  page,
}) => {
  await openStudy(page, "/study/session?deck=slips");
  await expect(option(page, en.study.board.deck)).not.toContainText(
    en.study.sets.slips,
  );
  await expect(guestAsk(page)).toBeVisible();
});

test("study mode from a scene: DECK shows the scene and its count, YOUR SESSION the size and first card", async ({
  page,
}) => {
  const [scene] = scenesSchema.parse(scenesJson);
  const ids = sceneWordIds(scene);
  const first = WORDS.find((w) => w.id === ids[0]);
  const session = page.getByRole("region", { name: en.study.board.session });

  await openStudy(page, `/study/session?scene=${scene.id}`);
  await expect(option(page, en.study.board.deck)).toContainText(
    `${en.study.sets.scene}${ids.length}`,
  );
  await expect(option(page, en.study.board.deck)).toContainText(scene.name);
  await expect(session).toContainText(
    String(sessionSize(null, ids.length, false, "flashcards")),
  );

  // The target word on the front, a first visit's direction; a phone shows only START's line.
  if ((page.viewportSize()?.width ?? 0) >= 600) {
    await expect(session).toContainText(first?.target ?? "");
  }

  await expect(guestAsk(page)).toBeVisible();
  await expect(
    option(page, en.study.board.type).getByRole("button").first(),
  ).toHaveAttribute("aria-disabled", "true");
  await expect(
    option(page, en.study.board.topic).getByRole("combobox"),
  ).toBeDisabled();
  await expectUncovered(page);
  await expectSignInOffer(page, studySignIn(page));
});

test("Enter on study mode's SIZE starts nothing for a guest", async ({
  page,
}) => {
  await openStudy(page);
  await option(page, en.study.board.size).getByRole("slider").focus();
  await page.keyboard.press("Enter");
  await page.waitForLoadState("networkidle");
  await expect(page.getByText(en.study.loadFailed)).toHaveCount(0);
  await expect(studySignIn(page)).toBeVisible();
});

test("the Wordbook asks a guest to sign in", async ({ page }) => {
  await page.goto("/wordbook");
  await expect(wordbookPrompt(page)).toBeVisible();
});
