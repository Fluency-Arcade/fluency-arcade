import { DAILY_ITEMS } from "@fluency-arcade/core/config/game";
import { en } from "@fluency-arcade/core/i18n/en";
import {
  type Browser,
  expect,
  type Locator,
  type Page,
} from "@playwright/test";

import { test as guest } from "./fixtures/guest";
import { right, seedHistory, WORDS } from "./fixtures/history";
import { test as signedIn } from "./fixtures/signedIn";
import { t } from "./fixtures/text";

/**
 * Loading states (docs/standards/loading-states.md section 3, #458): each page's skeleton
 * puts the screen's main frame where the loaded screen has it, so nothing
 * moves when the pack and the account arrive. The skeleton is the page's
 * static shell; with JavaScript off React never swaps the streamed screen
 * in, so a second browser with it off keeps the skeleton on show.
 */

/**
 * The page at `url` as its static shell paints it, in a browser like `page`'s
 * with JavaScript off. `status: false` for a fallback with no LOADING line
 * (the hub's).
 */
async function staticShell(
  page: Page,
  browser: Browser,
  url: string,
  { status = true } = {},
) {
  const {
    viewport,
    userAgent,
    deviceScaleFactor,
    isMobile,
    hasTouch,
    baseURL,
  } = guest.info().project.use;
  const context = await browser.newContext({
    // The page's own size, when a test narrows it.
    viewport: page.viewportSize() ?? viewport,
    userAgent,
    deviceScaleFactor,
    isMobile,
    hasTouch,
    baseURL,
    javaScriptEnabled: false,
  });

  await context.addCookies(await page.context().cookies());
  const shell = await context.newPage();

  await shell.goto(url);

  if (status) {
    await expect(shell.getByRole("status")).toHaveText(en.nav.loading);
  }

  // Measured in the pixel font, as the loaded page is.
  await shell.evaluate(() => document.fonts.ready);

  return shell;
}

/** The skeleton's element in `classes`: those of a loaded element that the skeleton uses too. */
async function skeletonPart(shell: Page, classes: string) {
  const selector = await shell.evaluate((list) => {
    const used = new Set(
      [...document.querySelectorAll("[inert] *")].flatMap((el) => [
        ...el.classList,
      ]),
    );

    return list
      .split(/\s+/)
      .filter((c) => used.has(c))
      .map((c) => `.${CSS.escape(c)}`)
      .join("");
  }, classes);

  expect(selector, `the skeleton has no part in "${classes}"`).not.toBe("");

  return shell.locator(`[inert] ${selector}`).first();
}

/**
 * Each of `frames` on the loaded page sits where its part sits in the
 * skeleton, as wide, to within a pixel. Heights are left out: a part may
 * grow downwards once its words arrive without moving anything above it.
 */
async function expectNoShift(
  page: Page,
  browser: Browser,
  url: string,
  frames: Locator[],
) {
  const loaded = [];

  for (const frame of frames) {
    await expect(frame).toBeVisible();
    loaded.push({
      box: await frame.boundingBox(),
      classes: (await frame.getAttribute("class")) ?? "",
    });
  }

  const shell = await staticShell(page, browser, url);

  for (const { box, classes } of loaded) {
    const part = await skeletonPart(shell, classes);
    const shown = await part.boundingBox();

    expect(box).not.toBeNull();
    expect(shown).not.toBeNull();

    for (const side of ["x", "y", "width"] as const) {
      const moved = Math.abs((shown?.[side] ?? 0) - (box?.[side] ?? 0));

      expect(moved, `${side} of "${classes}"`).toBeLessThanOrEqual(1);
    }
  }

  await shell.context().close();
}

guest("ARCADE: the cards don't move", async ({ page, browser }) => {
  await page.goto("/arcade");
  const list = page.getByRole("navigation", {
    name: en.arcadePage.listLabel,
  });

  await expect(list.getByRole("link").first()).toBeVisible();
  // The skeleton has the same links: measure once the streamed cards have replaced it.
  await expect(page.locator("[inert]")).toHaveCount(0);

  await expectNoShift(page, browser, "/arcade", [list]);
});

signedIn(
  "Daily: BACK, the heading and START QUIZ don't move",
  async ({ page, browser }) => {
    await page.goto("/daily");
    await expect(
      page
        .getByRole("list", { name: en.daily.learn.listAria })
        .getByRole("listitem"),
    ).toHaveCount(DAILY_ITEMS);

    await expectNoShift(page, browser, "/daily", [
      page.getByRole("link", { name: en.nav.backAria }),
      page.getByRole("heading", { name: en.daily.tag, level: 1 }).locator(".."),
      page.getByRole("heading", {
        name: t("daily.learn.title", { n: DAILY_ITEMS }),
      }),
      page.getByRole("link", { name: en.daily.learn.startQuiz }),
    ]);
  },
);

signedIn(
  "Daily quiz: BACK, the DAILY strip, the count and the board don't move",
  async ({ page, browser }) => {
    await page.goto("/daily/quiz");
    await expect(page.getByRole("button", { name: en.start })).toBeVisible();

    await expectNoShift(page, browser, "/daily/quiz", [
      page.getByRole("button", { name: en.nav.backAria, exact: true }),
      page.getByRole("heading", { name: en.daily.tag, level: 1 }).locator(".."),
      page.getByText(t("daily.itemCount", { n: 1, total: DAILY_ITEMS })),
      page
        .getByRole("img", { name: `${en.score} 0` })
        // The score's box, the HUD, then the board.
        .locator("xpath=ancestor::div[3]"),
    ]);
  },
);

/** `text` is painted in the static shell: shown, and not drawn in a see-through colour. */
async function expectPainted(shell: Page, text: string) {
  const word = shell.getByText(text, { exact: true }).locator("visible=true");

  await expect(word.first()).toBeVisible();
  const colours = await word
    .first()
    .evaluate((el) => [
      getComputedStyle(el).color,
      getComputedStyle(el).webkitTextFillColor,
    ]);

  for (const colour of colours) {
    expect(colour).not.toMatch(/rgba\(.*,\s*0\)|transparent/);
  }
}

guest(
  "fixed text is in the first paint: the hub's cards and a skeleton's words (#485, #819)",
  async ({ page, browser }) => {
    await page.goto("/");
    const hub = await staticShell(page, browser, "/", { status: false });

    // STORY waits in its place, as the hub's cards do for a pack with scenes (#819).
    await expectPainted(hub, en.nav.story);
    await expectPainted(hub, en.nav.arcade);
    await hub.context().close();

    const arcade = await staticShell(page, browser, "/arcade");

    await expectPainted(arcade, en.arcadePage.lines.wordbies);
    await arcade.context().close();

    const study = await staticShell(page, browser, "/study", {
      status: false,
    });

    await expectPainted(study, en.study.sets.due);
    await expectPainted(study, en.study.sets.new);
    await study.context().close();

    const wordbies = await staticShell(page, browser, "/arcade/wordbies");

    await expectPainted(wordbies, en.you);
    await wordbies.context().close();
  },
);

guest(
  "an arcade game's skeleton has no name plate, as the loaded game (#903)",
  async ({ page, browser }) => {
    await page.goto("/");
    // An arcade game has no name plate (#821), loading or loaded.
    const arcade = await staticShell(page, browser, "/arcade/dance-off");

    await expect(arcade.locator("[inert] h1")).toHaveCount(0);
    await arcade.context().close();
  },
);

signedIn(
  "Daily: the learn screen's frame is in the first paint (#502)",
  async ({ page, browser }) => {
    await page.goto("/");
    const shell = await staticShell(page, browser, "/daily");
    // With JavaScript off the streamed screen stays in Next's hidden div:
    // only what is shown counts.
    const shown = (text: string) =>
      shell.getByText(text, { exact: true }).locator("visible=true");

    // BACK's word is hidden on a phone: its link, named for screen readers, is there.
    await expect(
      shell
        .locator(`a[aria-label="${en.nav.backAria}"]`)
        .locator("visible=true"),
    ).toBeVisible();
    await expect(shell.locator("h1").locator("visible=true")).toHaveText(
      en.daily.tag,
    );
    await expect(
      shown(t("daily.learn.title", { n: DAILY_ITEMS })),
    ).toBeVisible();
    await expect(shown(en.daily.learn.startQuiz)).toBeVisible();
    await shell.context().close();
  },
);

signedIn(
  "Word stats: the range switch and the charts don't move, with one game or two, hundreds of answers or the longest meaning",
  async ({ page, browser, signedIn: player }) => {
    const [two, one, many] = [WORDS[30], WORDS[31], WORDS[32]];
    // The pack's longest meaning, which wraps beside or under the word.
    const [long] = WORDS.filter((w) => ![two, one, many].includes(w)).sort(
      (a, b) => (b.base[0]?.length ?? 0) - (a.base[0]?.length ?? 0),
    );

    await seedHistory(player.id, [
      { daysAgo: 2, rounds: [right(two), right(one)] },
      {
        daysAgo: 1,
        minigameId: "matching-pairs",
        rounds: [{ ...right(two), promptKind: "matchToTarget" as const }],
      },
      // "120 OF 120 RIGHT · LAST SEEN YESTERDAY" is wider than a 320px phone.
      { daysAgo: 1, rounds: Array.from({ length: 120 }, () => right(many)) },
      { daysAgo: 1, rounds: [right(long)] },
    ]);

    for (const [word, width] of [
      [two, null],
      [one, null],
      [many, 320],
      [long, 320],
      [long, 600],
    ] as const) {
      const url = `/wordbook/words/${encodeURIComponent(word.id)}`;

      if (width) {
        await page.setViewportSize({ width, height: 700 });
      }

      await page.goto(url);
      await expect(
        page.getByRole("heading", { name: word.target }),
      ).toBeVisible();

      await expectNoShift(page, browser, url, [
        page.getByRole("navigation", { name: en.wordStats.rangeLabel }),
        // The TYPICAL SPEED chart, under the head and the chip row.
        page.getByRole("img").first(),
      ]);
    }
  },
);
