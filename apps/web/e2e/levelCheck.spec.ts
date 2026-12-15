import { LEVEL_CHECK, RACE } from "@fluency-arcade/core/config/game";
import { en } from "@fluency-arcade/core/i18n/en";
import madeUp from "@fluency-arcade/core/packs/ko-en/madeUp.json";
import words from "@fluency-arcade/core/packs/ko-en/words.json";
import { type BrowserContext, expect, type Page } from "@playwright/test";

import { LEVEL_CHECK_COOKIE } from "../src/features/level-check/levelCheckCookie";
import { fastForwardTo, openCardFromHub } from "./fixtures/duel";
import { expectHydrated } from "./fixtures/hydration";
import { test } from "./fixtures/signedIn";
import { t } from "./fixtures/text";

/**
 * The level check (#769): a new account on a pack with made-up words sees it
 * at `/` before the hub. Walked through on the Korean pack.
 */
test.use({ guestPack: "ko-en", voiceLang: "ko-KR", seenLevelCheck: false });

const hubLink = (page: Page) =>
  page.getByRole("link", { name: new RegExp(en.nav.single) });

const bandWords = (page: Page, n: number) =>
  page.getByRole("group", { name: t("levelCheck.bandWords", { n }) });

/** Taps `real` of the band's real words and `fake` of its made-up ones. */
async function tap(page: Page, n: number, real: number, fake: number) {
  const group = bandWords(page, n);
  const tiles = group.getByRole("button");

  await expect(tiles).toHaveCount(15);

  const texts = await tiles.allTextContents();
  const isMadeUp = (text: string) => madeUp.includes(text);
  const picks = [
    ...texts.filter((x) => !isMadeUp(x)).slice(0, real),
    ...texts.filter(isMadeUp).slice(0, fake),
  ];

  for (const text of picks) {
    await group.getByRole("button", { name: text, exact: true }).click();
  }

  await expect(
    page.getByText(t("levelCheck.tapped", { n: real + fake })),
  ).toBeVisible();
  await page.getByRole("button", { name: en.levelCheck.next }).click();
}

/**
 * WebKit drops a Secure cookie over http://localhost, where the tests run
 * (players are on https), so it gets the cookie the server sent.
 */
async function keepCookie(context: BrowserContext, baseURL?: string) {
  if (!(await context.cookies()).some((c) => c.name === LEVEL_CHECK_COOKIE)) {
    await context.addCookies([
      { name: LEVEL_CHECK_COOKIE, value: "1", url: baseURL },
    ]);
  }
}

/** Opens `/play`'s difficulty row, in SETTINGS on a phone. */
async function openDifficulty(page: Page, isMobile: boolean) {
  await page.goto("/play");

  if (isMobile) {
    const settings = page.getByRole("button", { name: en.title.settings });

    await expectHydrated(settings);
    await settings.click();
  }
}

const difficulty = (page: Page, name: string) =>
  page.getByRole("radio", { name });

/** BRAND NEW on Where are you?: EASY, with no word check. */
async function brandNew(page: Page) {
  const tile = page.getByRole("radio", {
    name: new RegExp(en.levelCheck.where.brandNew.name),
  });

  await expectHydrated(tile);
  await tile.click();
  await page.getByRole("button", { name: en.levelCheck.continue }).click();
}

/** Answers quick check `n` of 5 right or wrong. */
async function answer(page: Page, n: number, right: boolean) {
  await expect(
    page.getByText(t("levelCheck.quickCount", { n, of: 5 })),
  ).toBeVisible();

  const word = await page.locator("main [lang=ko]").textContent();
  const meanings = new Set(
    words.filter((w) => w.target === word).flatMap((w) => w.base),
  );
  const options = page
    .getByRole("group", { name: en.levelCheck.meanings })
    .getByRole("button");
  const texts = await options.allTextContents();
  // Each option's text starts with its number key.
  const pick = texts.findIndex((x) => meanings.has(x.slice(1)) === right);

  await options.nth(pick).click();
}

for (const [pack, language] of [
  ["es-en", "SPANISH"],
  ["fr-en", "FRENCH"],
  ["ja-en", "JAPANESE"],
] as const) {
  test.describe(pack, () => {
    test.use({ guestPack: pack });

    test(`A new account on the ${language} pack gets the level check and its first band`, async ({
      page,
    }) => {
      await page.goto("/");

      await expect(
        page.getByRole("heading", {
          name: t("levelCheck.whereHeading", { language }),
        }),
      ).toBeVisible();

      const chats = page.getByRole("radio", {
        name: new RegExp(en.levelCheck.where.chats.name),
      });

      await expectHydrated(chats);
      await chats.click();
      await page.getByRole("button", { name: en.levelCheck.continue }).click();
      await expect(bandWords(page, 2).getByRole("button")).toHaveCount(15);
    });
  });
}

test("A new account can SKIP the level check, and then gets the hub", async ({
  page,
  context,
  baseURL,
}) => {
  await page.goto("/");

  const skip = page.getByRole("button", { name: en.levelCheck.skip });

  await expectHydrated(skip);
  await expect(
    page.getByRole("heading", {
      name: t("levelCheck.whereHeading", { language: "KOREAN" }),
    }),
  ).toBeVisible();
  await skip.click();
  await expect(hubLink(page)).toBeVisible();

  await keepCookie(context, baseURL);

  await page.reload();
  await expect(hubLink(page)).toBeVisible();
});

test("A new account finds its level: band 2 fails, band 1 passes, 4 of 5 in the quick check sets NORMAL", async ({
  page,
  isMobile,
}) => {
  await page.goto("/");

  const chats = page.getByRole("radio", {
    name: new RegExp(en.levelCheck.where.chats.name),
  });

  await expectHydrated(chats);
  await chats.click();
  await page.getByRole("button", { name: en.levelCheck.continue }).click();

  // 6 real words and a made-up one: 6 − 2 = 4, under 8, so band 1 is next.
  await tap(page, 2, 6, 1);
  await tap(page, 1, 9, 0);

  for (const [i, right] of [true, true, false, true, true].entries()) {
    await answer(page, i + 1, right);
  }

  await expect(
    page.getByRole("img", {
      name: t("levelCheck.resultSet", {
        difficulty: en.difficulty.names.normal,
      }),
    }),
  ).toBeVisible();
  // A phone shows the rows' short text.
  await expect(
    page.getByText(
      t(isMobile ? "levelCheck.passedShort" : "levelCheck.passed", {
        n: 9,
        of: 10,
      }),
    ),
  ).toBeVisible();
  await expect(
    page.getByText(
      t(isMobile ? "levelCheck.quickRightShort" : "levelCheck.quickRight", {
        n: 4,
        of: 5,
      }),
      { exact: true },
    ),
  ).toBeVisible();
  await page.getByRole("button", { name: en.levelCheck.start }).click();
  await expect(hubLink(page)).toBeVisible();

  // The Single player area plays at NORMAL now, with FIND MY LEVEL by it
  // (in SETTINGS on a phone).
  await openDifficulty(page, isMobile);
  await expect(difficulty(page, en.difficulty.names.normal)).toHaveAttribute(
    "aria-checked",
    "true",
  );
  await expect(
    page.getByRole("link", { name: en.levelCheck.findMyLevel }),
  ).toBeVisible();
});

test("FIND MY LEVEL retakes the check from Single player, with BACK in place of SKIP", async ({
  page,
  isMobile,
}) => {
  await openDifficulty(page, isMobile);
  await page.getByRole("link", { name: en.levelCheck.findMyLevel }).click();
  await expect(page).toHaveURL("/level");
  await expect(page.getByRole("link", { name: en.nav.backAria })).toBeVisible();
  await expect(
    page.getByRole("button", { name: en.levelCheck.skip }),
  ).toHaveCount(0);
  await brandNew(page);
  await expect(page).toHaveURL("/play");

  await openDifficulty(page, isMobile);
  await expect(difficulty(page, en.difficulty.names.easy)).toHaveAttribute(
    "aria-checked",
    "true",
  );
});

test("A Typing race all right after the check asks TOO EASY?, and MOVE UP sets the next difficulty", async ({
  page,
  context,
  baseURL,
  isMobile,
}) => {
  await page.goto("/");
  await brandNew(page);
  await expect(hubLink(page)).toBeVisible();
  await keepCookie(context, baseURL);

  await openCardFromHub(page, en.modes["typing-race"], en.title.play);
  await page.getByRole("button", { name: en.start }).click();
  // Korean has a keyboard of its own: its one-time tip comes first, and
  // GOT IT starts the race.
  await page.getByRole("button", { name: en.keyboardTip.done }).click();

  const text = page
    .locator("label")
    .filter({ hasText: en.race.textLabel })
    .locator("[lang='ko']");
  const input = page.getByRole("textbox", { name: en.race.inputLabel });

  await expect(text).toBeVisible();
  await expectHydrated(input);
  // Enough words right for the nudge to judge the game.
  const right = (await text.locator(":scope > span").allInnerTexts()).slice(
    0,
    LEVEL_CHECK.nudgeMinRounds,
  );

  await input.pressSequentially(`${right.join(" ")} `);
  // Nothing more typed: the snow catches Stik, which ends the run.
  await page.clock.fastForward(RACE.runMs);
  await fastForwardTo(page, page.getByText(en.gameOver));
  await expect(page.getByText(en.levelNudge.upTitle)).toBeVisible();
  await page
    .getByRole("button", {
      name: t("levelNudge.moveUp", { to: en.difficulty.names.normal }),
    })
    .click();
  await expect(page.getByText(en.levelNudge.upTitle)).toHaveCount(0);

  await openDifficulty(page, isMobile);
  await expect(difficulty(page, en.difficulty.names.normal)).toHaveAttribute(
    "aria-checked",
    "true",
  );
});
