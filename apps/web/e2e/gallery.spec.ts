import { galleryTopics } from "@fluency-arcade/core/features/gallery/galleryTopics";
import { paintCutOffs } from "@fluency-arcade/core/features/gallery/paintedCells";
import { en } from "@fluency-arcade/core/i18n/en";
import { loadPack } from "@fluency-arcade/core/packs/index";
import { expect, type Page } from "@playwright/test";

import { PACK, test as guest } from "./fixtures/guest";
import { right, seedHistory, WORDS } from "./fixtures/history";
import { expectHydrated } from "./fixtures/hydration";
import { test } from "./fixtures/signedIn";
import { option } from "./fixtures/study";
import { t } from "./fixtures/text";

/**
 * The gallery (#1292): a framed pixel picture per topic that fills in as
 * the account learns the topic's words. A picture opens big with its three
 * counts, STUDY opens study mode on the topic, a later visit says how many
 * pixels are new, and a guest is asked to sign in.
 */

const TOPIC = "food";
const NAME = en.topics.names[TOPIC];

/** PACK's words in TOPIC, in pack order. */
const FOOD = WORDS.filter((w) => "topics" in w && w.topics?.includes(TOPIC));

const frames = (page: Page) =>
  page.getByRole("list", { name: en.gallery.framesLabel });

/** TOPIC's frame. */
const frame = (page: Page) =>
  frames(page)
    .getByRole("listitem")
    .filter({ has: page.getByRole("heading", { name: NAME, exact: true }) });

/** STUDY for TOPIC, in its frame or its opened picture. */
const STUDY = t("wordbook.focus.weakTopicStudyAria", {
  name: NAME.toLowerCase(),
});

/** PACK's topics as a new account's gallery shows them. */
const blankTopics = async () => galleryTopics(await loadPack(PACK), []);

test("a picture opens by keyboard with its topic's three counts, and STUDY opens study mode on the topic", async ({
  page,
  signedIn,
}) => {
  const topics = await blankTopics();
  const words = topics.find((at) => at.topic === TOPIC)?.words ?? 0;
  const [solid, met] = FOOD;

  // One word right over two months (SOLID: painted), one met yesterday (sketched).
  await seedHistory(signedIn.id, [
    ...[60, 55, 40].map((daysAgo) => ({ daysAgo, rounds: [right(solid)] })),
    { daysAgo: 1, rounds: [right(solid), right(met)] },
  ]);
  await page.goto("/wordbook/gallery");

  await expect(
    page.getByRole("heading", { name: en.gallery.title, level: 1 }),
  ).toBeVisible();
  await expect(frames(page).getByRole("listitem")).toHaveCount(topics.length);
  await expect(frame(page)).toContainText(
    t("gallery.painted", { painted: 1, words }),
  );

  const picture = frame(page).getByRole("button", {
    name: t("gallery.pictureAria", {
      name: NAME,
      painted: 1,
      words,
      sketched: 1,
    }),
  });

  await expectHydrated(picture);
  await picture.focus();
  await page.keyboard.press("Enter");

  const dialog = page.getByRole("dialog", { name: NAME });

  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("listitem")).toHaveText([
    t("gallery.counts.painted", { n: 1 }),
    t("gallery.counts.sketched", { n: 1 }),
    t("gallery.counts.blank", { n: words - 2 }),
  ]);
  await expect(dialog.getByRole("link", { name: STUDY })).toHaveAttribute(
    "href",
    `/study/session?topic=${TOPIC}`,
  );

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(picture).toBeFocused();

  await frame(page).getByRole("link", { name: STUDY }).click();
  await expect(page).toHaveURL(`/study/session?topic=${TOPIC}`);
  await expect(
    option(page, en.study.board.topic).getByRole("combobox"),
  ).toHaveValue(TOPIC);
});

test("a new account's frames are blank under one line that says how they fill, and the next visit counts the new pixels", async ({
  page,
  signedIn,
}) => {
  const words =
    (await blankTopics()).find((at) => at.topic === TOPIC)?.words ?? 0;
  // The pixels one met word of the topic sketches in.
  const fresh = paintCutOffs({ words, met: 1, painted: 0 }).sketched;
  const plus = (n: number) =>
    frame(page).getByText(`+${String(n)}`, { exact: true });

  expect(fresh).toBeGreaterThan(0);

  await page.goto("/wordbook/gallery");
  await expect(page.getByText(en.gallery.empty)).toBeVisible();
  // The browser keeps what this visit showed once the frames have hydrated.
  await expectHydrated(frame(page).getByRole("button"));
  await expect(frames(page).getByText(/^\+\d/)).toHaveCount(0);

  await seedHistory(signedIn.id, [{ daysAgo: 0, rounds: [right(FOOD[0])] }]);
  await page.reload();

  await expect(plus(fresh)).toBeVisible();
  await expect(
    frame(page).getByText(t("gallery.freshAria", { n: fresh })),
  ).toBeAttached();
  await expect(page.getByText(en.gallery.empty)).toBeHidden();

  // Seen now: nothing is new on the visit after.
  await expectHydrated(frame(page).getByRole("button"));
  await page.reload();
  await expect(
    frame(page).getByText(t("gallery.painted", { painted: 0, words })),
  ).toBeVisible();
  await expectHydrated(frame(page).getByRole("button"));
  await expect(frames(page).getByText(/^\+\d/)).toHaveCount(0);
});

test("with less motion asked for, new pixels are counted but don't draw in", async ({
  page,
  signedIn,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/wordbook/gallery");
  await expectHydrated(frame(page).getByRole("button"));

  await seedHistory(signedIn.id, [{ daysAgo: 0, rounds: [right(FOOD[0])] }]);
  await page.reload();

  await expect(frame(page).getByText(/^\+\d+$/)).toBeVisible();
  expect(
    await frame(page)
      .getByRole("button")
      .evaluate((el) => el.getAnimations({ subtree: true }).length),
  ).toBe(0);
});

guest(
  "a guest's gallery shows the topics' blank frames under the sign-in ask, with no STUDY",
  async ({ page }) => {
    const topics = await blankTopics();
    const main = page.getByRole("main");

    await page.goto("/wordbook/gallery");
    await expect(main.getByText(en.wordbook.guestTitle)).toBeVisible();
    await expect(
      main.getByRole("button", { name: en.account.signIn, exact: true }),
    ).toBeVisible();

    for (const at of topics) {
      await expect(
        main.getByText(en.topics.names[at.topic], { exact: true }),
      ).toBeVisible();
    }

    // Nothing to press but the sign-in ask: no picture opens and no STUDY.
    await expect(main.getByRole("link")).toHaveCount(0);
    await expect(main.getByRole("button")).toHaveCount(1);
  },
);
