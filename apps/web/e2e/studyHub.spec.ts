import { de } from "@fluency-arcade/core/i18n/de";
import { en } from "@fluency-arcade/core/i18n/en";
import { es } from "@fluency-arcade/core/i18n/es";
import { fr } from "@fluency-arcade/core/i18n/fr";
import { ja } from "@fluency-arcade/core/i18n/ja";
import { ko } from "@fluency-arcade/core/i18n/ko";
import { pl } from "@fluency-arcade/core/i18n/pl";
import { zh } from "@fluency-arcade/core/i18n/zh";
import { expect, type Page } from "@playwright/test";

import { test } from "./fixtures/guest";
import { expectHydrated } from "./fixtures/hydration";

/**
 * The study hub (#1220): the hub's STUDY card opens `/study`, four cards,
 * LESSONS (word lessons' topics, #1299), STUDY (study mode's options board),
 * WORDBOOK and GALLERY (#1292), which a guest can open too. BACK from each
 * comes back to it, and its own BACK goes to the hub. A link that picks a
 * deck skips it.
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

test("the study hub opens word lessons, study mode, the Wordbook and the gallery, and BACK comes back to it", async ({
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

  await card(page, en.study.practise).click();
  await expect(page).toHaveURL("/study/session");
  // The board has the name of the card pressed (#1344).
  await expect(
    page.getByRole("heading", { name: en.study.practise, level: 1 }),
  ).toBeVisible();
  await expect(
    page.getByText(en.study.guestTitle).locator("visible=true"),
  ).toBeVisible();
  await back(page, "/study");

  await card(page, en.study.wordbook).click();
  await expect(page).toHaveURL("/wordbook");
  await back(page, "/study");

  await card(page, en.gallery.title).click();
  await expect(page).toHaveURL("/wordbook/gallery");
  await expect(
    page.getByRole("heading", { name: en.gallery.title, level: 1 }),
  ).toBeVisible();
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
  await expect(card(page, en.study.practise)).toBeFocused();
  await page.keyboard.press(next);
  await expect(card(page, en.study.wordbook)).toBeFocused();
  await page.keyboard.press(next);
  await expect(card(page, en.gallery.title)).toBeFocused();
  await page.keyboard.press(previous);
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

test("on a desktop a study hub card has a 150px picture and a 34px name (round 77)", async ({
  page,
}) => {
  test.skip(
    (page.viewportSize()?.width ?? 0) < 1200,
    "a phone or tablet stacks the cards in rows, with their own sizes",
  );

  await page.goto("/study");

  const lessons = page
    .getByRole("navigation", { name: en.study.hubLabel })
    .getByRole("link", { name: en.lessons.title });

  await expectHydrated(lessons);

  expect((await lessons.locator("svg").first().boundingBox())?.width).toBe(150);
  await expect(lessons.getByText(en.lessons.title)).toHaveCSS(
    "font-size",
    "34px",
  );
});

/** A course for each interface language (the course's base language, ADR 0037). */
const INTERFACES = [
  ["es-en", en],
  ["en-de", de],
  ["en-es", es],
  ["en-fr", fr],
  ["en-pl", pl],
  ["en-ja", ja],
  ["en-ko", ko],
  ["en-zh", zh],
] as const;

/**
 * 1280 wide, a short laptop window (1366 by 768 less a taskbar and the
 * browser's bars), two big screens, and the narrowest screen that sets the
 * four cards side by side.
 */
const FOUR_CARD_SCREENS = [
  { width: 1280, height: 800 },
  { width: 1366, height: 608 },
  { width: 1920, height: 1080 },
  { width: 2560, height: 1400 },
  { width: 600, height: 500 },
];

for (const [pack, messages] of INTERFACES) {
  test.describe(`in the ${pack} course's interface language`, () => {
    test.use({ guestPack: pack });

    test("every hub and study hub card's name fits inside its card, under its picture (round 77)", async ({
      page,
    }) => {
      test.skip(
        (page.viewportSize()?.width ?? 0) < 1200,
        "a phone or tablet stacks the cards in rows, with their own sizes",
      );

      for (const screen of FOUR_CARD_SCREENS) {
        await page.setViewportSize(screen);

        for (const [path, label] of [
          ["/", messages.nav.areasLabel],
          ["/study", messages.study.hubLabel],
        ]) {
          await page.goto(path);

          const cards = page
            .getByRole("navigation", { name: label })
            .getByRole("link");

          await expectHydrated(cards.last());

          // Each piece of text in a card against the room between the
          // card's padding, less the letter spacing after its last letter.
          const over = await cards.evaluateAll((links) =>
            links.flatMap((link) => {
              const style = getComputedStyle(link);
              const room =
                link.clientWidth -
                parseFloat(style.paddingLeft) -
                parseFloat(style.paddingRight);
              const walker = document.createTreeWalker(
                link,
                NodeFilter.SHOW_TEXT,
              );
              const wide: string[] = [];

              for (
                let node = walker.nextNode();
                node;
                node = walker.nextNode()
              ) {
                const parent = node.parentElement;
                const range = document.createRange();

                range.selectNodeContents(node);

                const width =
                  range.getBoundingClientRect().width -
                  (parent
                    ? parseFloat(getComputedStyle(parent).letterSpacing) || 0
                    : 0);

                if (width > room) {
                  wide.push(`${node.textContent ?? ""} ${String(width)}`);
                }
              }

              return wide;
            }),
          );

          expect(over, `${path} at ${String(screen.width)}`).toEqual([]);

          // The picture ends above the name, in a short window too (DAILY's
          // flame is the tallest).
          const gaps = await cards.evaluateAll((links) =>
            links.map((link) => {
              const picture = link.querySelector("svg");
              const texts = document.createTreeWalker(
                link,
                NodeFilter.SHOW_TEXT,
              );
              const name = document.createRange();

              name.selectNodeContents(texts.nextNode() ?? link);

              return (
                name.getBoundingClientRect().top -
                (picture?.getBoundingClientRect().bottom ?? 0)
              );
            }),
          );

          for (const gap of gaps) {
            expect(
              gap,
              `${path} at ${String(screen.width)}x${String(screen.height)}`,
            ).toBeGreaterThanOrEqual(6);
          }
        }
      }
    });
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

  // The hub's four cards, and the study hub's four on the same row, each
  // where the hub's card of the same number sits.
  expect(hub).toHaveLength(4);
  expect(study).toHaveLength(4);

  study.forEach((box, i) => {
    const moved = [
      box.x - hub[i].x,
      box.y - hub[i].y,
      box.width - hub[i].width,
      box.height - hub[i].height,
    ].map(Math.abs);

    // To the pixel, as the two pages lay their cards out alike.
    expect(Math.max(...moved), `card ${String(i)}`).toBeLessThanOrEqual(1);
  });
});
