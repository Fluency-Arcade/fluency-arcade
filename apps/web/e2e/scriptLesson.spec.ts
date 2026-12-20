import { SCRIPT_LESSON } from "@fluency-arcade/core/config/game";
import { en } from "@fluency-arcade/core/i18n/en";
import kana from "@fluency-arcade/core/packs/ja-en/script.json";
import letters from "@fluency-arcade/core/packs/ko-en/script.json";
import { expect, type Page } from "@playwright/test";

import { test } from "./fixtures/guest";
import { lastSaid } from "./fixtures/heard";
import { expectHydrated } from "./fixtures/hydration";
import { t } from "./fixtures/text";

/**
 * The script lesson at `/read` (#995), on the Korean pack: MEET's tiles
 * said in the pack's voice, the drill, and the next group; and hiragana on
 * the Japanese pack (#1044). The level check test opens it from NOT YET.
 */
test.use({ guestPack: "ko-en", voiceLang: "ko-KR" });

const sounds = (page: Page) =>
  page.getByRole("group", { name: en.script.sounds });

const round = (page: Page, n: number) =>
  page.getByRole("img", {
    name: t("script.progress", { n, of: SCRIPT_LESSON.drillRounds }),
  });

type Letter = (typeof letters)[number];

/** The drilled letter, read from its button's name. */
async function drilled(page: Page, chart: readonly Letter[]) {
  const hear = t("script.sayLetter", { letter: "" });
  const name = await page
    .getByRole("button", { name: new RegExp(`${hear}$`) })
    .getAttribute("aria-label");
  const letter = chart.find((l) => `${l.letter}${hear}` === name);

  if (!letter) {
    throw new Error(`No drilled letter in "${String(name)}"`);
  }

  return letter;
}

/** Picks round `n`'s right sound with its number key, or a wrong one by tap, then waits out the beat. */
async function answer(
  page: Page,
  n: number,
  right: boolean,
  chart: readonly Letter[] = letters,
) {
  await expect(round(page, n)).toBeVisible();

  const letter = await drilled(page, chart);
  const options = await sounds(page).getByRole("button").allTextContents();
  // A choice button's text starts with its number key.
  const index = options.findIndex((o) => o.slice(1) === letter.sound);

  if (right) {
    await page.keyboard.press(String(index + 1));
  } else {
    await sounds(page)
      .getByRole("button")
      .nth(index === 0 ? 1 : 0)
      .click();
    await expect.poll(() => lastSaid(page)).toBe(letter.say);
  }

  await page.clock.fastForward(SCRIPT_LESSON.wrongBeatMs);
}

test("LEARN HANGUL: MEET says each letter, the drill marks a wrong pick and says the letter, then group 2 opens", async ({
  page,
  isMobile,
}) => {
  await page.goto("/read");
  await expect(
    page.getByRole("heading", { name: en.script.hangul.title }),
  ).toBeVisible();
  await expect(
    page.getByRole("list", { name: t("script.chart", { done: 0, total: 40 }) }),
  ).toBeVisible();

  // ㅓ is said with the silent ㅇ, ㄱ (group 2) with ㅏ.
  const eo = page.getByRole("button", {
    name: t("script.letter", { letter: "ㅓ", sound: "eo" }),
  });

  await expectHydrated(eo);
  await eo.click();
  await expect(eo).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => lastSaid(page)).toBe("어");

  await page.getByRole("button", { name: en.script.practise }).click();

  for (let n = 1; n <= SCRIPT_LESSON.drillRounds; n++) {
    await answer(page, n, n !== 2);
  }

  await expect(
    // A phone shows the group's short text.
    page.getByText(
      t(isMobile ? "script.groupShort" : "script.group", { n: 2, of: 8 }),
    ),
  ).toBeVisible();
  await expect(
    page.getByRole("list", { name: t("script.chart", { done: 5, total: 40 }) }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", {
      name: t("script.letter", { letter: "ㄱ", sound: "g" }),
    }),
  ).toBeVisible();
});

test("LEARN HANGUL by keyboard alone: Enter on PRACTISE, keys 1 to 4, through HANGUL DONE, AGAIN and PLAY", async ({
  page,
}) => {
  await page.goto("/read");
  await expectHydrated(page.getByRole("button", { name: en.script.practise }));

  for (let group = 1; group <= 8; group++) {
    // Focus is on PRACTISE each time MEET opens, the last drill's answers gone.
    await expect(
      page.getByRole("button", { name: en.script.practise }),
    ).toBeFocused();
    await page.keyboard.press("Enter");

    for (let n = 1; n <= SCRIPT_LESSON.drillRounds; n++) {
      await answer(page, n, true);
    }
  }

  await expect(
    page.getByRole("heading", { name: en.script.hangul.done }),
  ).toBeVisible();
  await expect(
    page.getByRole("list", {
      name: t("script.chart", { done: 40, total: 40 }),
    }),
  ).toBeVisible();
  const play = page.getByRole("link", { name: en.script.play });

  // PLAY leaves as BACK does: to `/` when the lesson wasn't opened from a retake.
  await expect(play).toBeFocused();
  await expect(play).toHaveAttribute("href", "/");

  await page.getByRole("button", { name: en.script.again }).click();
  await expect(
    page.getByRole("list", { name: t("script.chart", { done: 0, total: 40 }) }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", {
      name: t("script.letter", { letter: "ㅏ", sound: "a" }),
    }),
  ).toBeVisible();
});

test.describe("on the Japanese pack", () => {
  test.use({ guestPack: "ja-en", voiceLang: "ja-JP" });

  test("LEARN HIRAGANA: 46 kana in 10 groups, each said as itself; group 1's drill opens group 2", async ({
    page,
    isMobile,
  }) => {
    await page.goto("/read");
    await expect(
      page.getByRole("heading", { name: en.script.japanese.title }),
    ).toBeVisible();
    await expect(
      page.getByRole("list", {
        name: t("script.chart", { done: 0, total: 46 }),
      }),
    ).toBeVisible();

    const u = page.getByRole("button", {
      name: t("script.letter", { letter: "う", sound: "u" }),
    });

    await expectHydrated(u);
    await u.click();
    await expect.poll(() => lastSaid(page)).toBe("う");

    await page.getByRole("button", { name: en.script.practise }).click();

    for (let n = 1; n <= SCRIPT_LESSON.drillRounds; n++) {
      await answer(page, n, n !== 2, kana);
    }

    await expect(
      page.getByText(
        t(isMobile ? "script.groupShort" : "script.group", { n: 2, of: 10 }),
      ),
    ).toBeVisible();
    await expect(
      page.getByRole("list", {
        name: t("script.chart", { done: 5, total: 46 }),
      }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", {
        name: t("script.letter", { letter: "か", sound: "ka" }),
      }),
    ).toBeVisible();
  });
});

test.describe("on a pack with no script lesson", () => {
  test.use({ guestPack: "es-en", voiceLang: "es-ES" });

  test("/read goes to /", async ({ page }) => {
    await page.goto("/read");
    await expect(page).toHaveURL("/");
  });
});
