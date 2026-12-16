import { youLines } from "@fluency-arcade/core/features/story/scenes";
import { en } from "@fluency-arcade/core/i18n/en";
import scenesJson from "@fluency-arcade/core/packs/ko-en/scenes.json";
import { scenesSchema } from "@fluency-arcade/core/packs/schema";
import { expect, type Page } from "@playwright/test";

import { band, hearts } from "./fixtures/duel";
import { PACK, test } from "./fixtures/guest";
import { expectHydrated } from "./fixtures/hydration";
import { t } from "./fixtures/text";

/** The story game is played in Korean, so the guest has picked it, with a Korean voice. */
test.use({ guestPack: "ko-en", voiceLang: "ko-KR" });

const scenes = scenesSchema.parse(scenesJson);
const [scene] = scenes;
const lines = youLines(scene);

/** A YOU line's tiles in its own order: its words, the full stop or ! at the end shown apart. */
const wordsOf = (line: string) => line.replace(/[.!?]+$/, "").split(" ");

/** Places line `i`'s tiles in order, or back to front, and checks it. */
async function build(page: Page, i: number, order: "right" | "reversed") {
  const tiles = page.getByRole("group", { name: en.sentence.tileRow });
  const words = wordsOf(lines[i].target);

  await expect(
    page.getByText(t("story.lineOf", { n: i + 1, total: lines.length })),
  ).toBeVisible();
  await expect(tiles.getByRole("button").first()).toBeEnabled();

  for (const word of order === "right" ? words : words.reverse()) {
    await tiles
      .getByRole("button", { name: word, exact: true })
      .first()
      .click();
  }

  await page.getByRole("button", { name: en.sentence.check }).click();
}

test("A guest plays the first scene at Easy: a line right, a line wrong, then SCENE CLEARED with the line to review", async ({
  page,
}) => {
  // The hub's STORY card, once the browser's Korean voice is known.
  const story = page.getByRole("link", { name: new RegExp(en.nav.story) });

  await page.goto("/");
  await expectHydrated(story);
  await story.click();
  await expect(page).toHaveURL("/story");

  // The scene list, with the guest's notice.
  await expect(
    page.getByText(t("story.guestNotice", { n: scenes.length })),
  ).toBeVisible();
  await page.getByRole("link", { name: new RegExp(scene.name, "i") }).click();
  await expect(page).toHaveURL(`/story/${scene.id}`);

  // EASY is picked to start with.
  await expect(
    page.getByRole("radio", { name: en.story.difficulties.easy }),
  ).toBeChecked();
  await page.getByRole("link", { name: en.story.start }).click();
  await expect(page).toHaveURL(`/story/${scene.id}/play/easy`);

  // It counts down on its own: the first YOU line, built right.
  await build(page, 0, "right");
  await expect(band(page, en.correct)).toBeVisible();

  // The second back to front: a heart breaks and the line is shown.
  await build(page, 1, "reversed");
  await expect(band(page, en.wrong)).toBeVisible();
  await expect(hearts(page, 2)).toBeVisible();

  for (const i of lines.keys().drop(2)) {
    await build(page, i, "right");
  }

  await expect(page.getByText(en.story.over.cleared)).toBeVisible();
  await expect(
    page.getByText(
      t("story.over.right", { n: lines.length - 1, total: lines.length }),
    ),
  ).toBeVisible();

  // TO REVIEW: the line missed, with the tiles as placed struck through.
  const review = page.getByRole("region", { name: en.story.over.toReview });

  await expect(review.getByRole("listitem")).toHaveCount(1);
  await expect(review).toContainText(lines[1].target);
  await expect(
    page.getByRole("button", { name: en.story.over.playAgain }),
  ).toBeVisible();
});

test("LISTEN says the scene's first line in the device's own Korean voice", async ({
  page,
}) => {
  await page.goto(`/story/${scene.id}/listen`);

  // Only the pack's language is set, never a voice (#838), though the fake
  // voice is ko-KR.
  await expect
    .poll(() =>
      page.evaluate(() =>
        "e2eVoices" in window && Array.isArray(window.e2eVoices)
          ? (window.e2eVoices as unknown[]).at(0)
          : null,
      ),
    )
    .toEqual({ lang: "ko", voice: null });
});

test("LISTEN's BREAKDOWN shows each line's parts and grammar, staying open from line to line with nothing moving", async ({
  page,
}) => {
  const [first, second] = scene.lines;
  const toggle = page.getByRole("button", { name: en.story.breakdown });

  await page.goto(`/story/${scene.id}/listen`);
  await expectHydrated(toggle);
  // The clock holds from here (well inside the gap before the next line),
  // so LISTEN stays on the line the test is on, still playing: BREAKDOWN
  // doesn't pause it.
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 200));
  await expect(
    page.getByText(t("story.lineOf", { n: 1, total: scene.lines.length })),
  ).toBeVisible();

  // Closed when LISTEN opens.
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(
    page.getByText(first.breakdown[0].base, { exact: true }),
  ).toBeHidden();

  const english = page.getByText(first.base, { exact: true });
  const replay = page.getByRole("button", { name: en.story.replay });
  const before = {
    english: await english.boundingBox(),
    replay: await replay.boundingBox(),
  };

  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");

  for (const part of first.breakdown) {
    await expect(page.getByText(part.base, { exact: true })).toBeVisible();
  }

  expect(await english.boundingBox()).toEqual(before.english);
  expect(await replay.boundingBox()).toEqual(before.replay);

  // Still open on the next line, showing its parts: 잔 with its counter
  // grammar point, 주세요 with its note.
  await page.getByRole("button", { name: en.story.next }).click();
  await expect(page.getByText(second.base, { exact: true })).toBeVisible();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByText("counter for cups and glasses")).toBeVisible();

  for (const part of second.breakdown) {
    await expect(page.getByText(part.base, { exact: true })).toBeVisible();
  }

  expect(
    (await page.getByText(second.base, { exact: true }).boundingBox())?.y,
  ).toBe(before.english?.y);
  expect(await replay.boundingBox()).toEqual(before.replay);
});

test.describe("in Spanish", () => {
  test.use({ guestPack: PACK, voiceLang: "es-ES" });

  test("the hub's STORY card opens the same first scene", async ({ page }) => {
    const story = page.getByRole("link", { name: new RegExp(en.nav.story) });

    await page.goto("/");
    await expectHydrated(story);
    await story.click();
    await page.getByRole("link", { name: new RegExp(scene.name, "i") }).click();
    await expect(page).toHaveURL(`/story/${scene.id}`);
  });
});
