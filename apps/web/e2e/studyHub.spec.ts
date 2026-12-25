import { en } from "@fluency-arcade/core/i18n/en";
import { expect, type Page } from "@playwright/test";

import { test } from "./fixtures/guest";
import { expectHydrated } from "./fixtures/hydration";

/**
 * The study hub (#1220): the hub's STUDY card opens `/study`, three cards,
 * LESSONS (word lessons' topics, #1299), STUDY (study mode's options board)
 * and WORDBOOK, which a guest can open too. BACK from each comes back to
 * it, and its own BACK goes to the hub. A link that picks a deck skips it.
 */

const card = (page: Page, name: string) =>
  page
    .getByRole("navigation", { name: en.study.hubLabel })
    .getByRole("link", { name, exact: true });

/** The top bar's BACK, landing on `to`. */
async function back(page: Page, to: string) {
  const link = page.getByRole("link", { name: en.nav.backAria, exact: true });

  await expectHydrated(link);
  await link.click();
  await expect(page).toHaveURL(to);
}

test("the study hub opens word lessons, study mode and the Wordbook, and BACK comes back to it", async ({
  page,
}) => {
  const study = page.getByRole("link", { name: new RegExp(en.nav.study) });

  await page.goto("/");
  await expectHydrated(study);
  await study.click();
  await expect(page).toHaveURL("/study");
  await expect(
    page.getByRole("heading", { name: en.study.title, level: 1 }),
  ).toBeVisible();

  await expectHydrated(card(page, en.lessons.title));
  await card(page, en.lessons.title).click();
  await expect(page).toHaveURL("/study/lessons");
  await expect(
    page.getByRole("heading", { name: en.lessons.title, level: 1 }),
  ).toBeVisible();
  await back(page, "/study");

  await card(page, en.nav.study).click();
  await expect(page).toHaveURL("/study/session");
  await expect(
    page.getByText(en.study.guestTitle).locator("visible=true"),
  ).toBeVisible();
  await back(page, "/study");

  await card(page, en.study.wordbook).click();
  await expect(page).toHaveURL("/wordbook");
  await back(page, "/study");
  await back(page, "/");
});

test("the arrow keys move between the study hub's cards", async ({ page }) => {
  await page.goto("/study");
  const lessonsCard = card(page, en.lessons.title);

  await expectHydrated(lessonsCard);
  // Side by side on a desktop, one under the other on a phone.
  const [next, previous] =
    (page.viewportSize()?.width ?? 0) < 600
      ? (["ArrowDown", "ArrowUp"] as const)
      : (["ArrowRight", "ArrowLeft"] as const);

  await lessonsCard.focus();
  await page.keyboard.press(next);
  await expect(card(page, en.nav.study)).toBeFocused();
  await page.keyboard.press(next);
  await expect(card(page, en.study.wordbook)).toBeFocused();
  await page.keyboard.press(previous);
  await page.keyboard.press(previous);
  await expect(lessonsCard).toBeFocused();
});

for (const deck of ["deck=due", "missed=word.dog&from=daily", "scene=cafe"]) {
  test(`an old study link with ?${deck} opens the options board`, async ({
    page,
  }) => {
    await page.goto(`/study?${deck}`);
    await expect(page).toHaveURL(`/study/session?${deck}`);
  });
}

test("on a tablet or desktop the study hub's cards are the hub's size, where the hub's sit", async ({
  page,
}) => {
  test.skip(
    (page.viewportSize()?.width ?? 0) < 600,
    "a phone stacks the cards in rows under the top bar",
  );

  const boxes = async (name: string) => {
    // Links, and a guest's locked DAILY, announced as one.
    const cards = page.getByRole("navigation", { name }).getByRole("link");

    // Measured once the screen has streamed in over its fallback.
    await expectHydrated(cards.last());

    return Promise.all(
      (await cards.all()).map(async (c) => {
        const box = await c.boundingBox();

        return box ?? { x: 0, y: 0, width: 0, height: 0 };
      }),
    );
  };

  await page.goto("/");
  const hub = await boxes(en.nav.areasLabel);

  await page.goto("/study");
  const study = await boxes(en.study.hubLabel);

  // The hub's four cards; the study hub's three are centred on the same row,
  // so each sits half a step right of the hub's card of the same number.
  expect(hub).toHaveLength(4);
  expect(study).toHaveLength(3);

  const halfStep = (hub[1].x - hub[0].x) / 2;

  study.forEach((box, i) => {
    const moved = [
      box.x - (hub[i].x + halfStep),
      box.y - hub[i].y,
      box.width - hub[i].width,
      box.height - hub[i].height,
    ].map(Math.abs);

    // To the pixel, as the two pages lay their cards out alike.
    expect(Math.max(...moved), `card ${String(i)}`).toBeLessThanOrEqual(1);
  });
});
