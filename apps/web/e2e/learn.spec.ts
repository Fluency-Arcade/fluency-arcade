import { en } from "@fluency-arcade/core/i18n/en";
import { listPacks, loadPack } from "@fluency-arcade/core/packs/index";
import { expect, test } from "@playwright/test";

import { PACK_COOKIE } from "../src/features/language/packCookie";
import {
  learnContent,
  learnCourses,
  learnPath,
} from "../src/features/learn/learnPage";

/**
 * Each language's public page, on a first visit (no language picked yet):
 * it shows the language, and PLAY picks its pack and opens the hub. Only
 * the courses learned from English have one (#1067).
 */
for (const pack of learnCourses()) {
  test(`the ${pack.target.name} page leads into play`, async ({ page }) => {
    await page.goto(learnPath(pack.target.name));
    await expect(
      page.getByRole("heading", { level: 1, name: pack.target.nativeName }),
    ).toBeVisible();
    await expect(
      page.getByRole("img", { name: /^[\d,]+ words$/ }).first(),
    ).toBeVisible();
    const choice = page.waitForResponse(
      async (r) =>
        (await r.headerValue("set-cookie"))?.includes(
          `${PACK_COOKIE}=${pack.id}`,
        ) === true,
    );

    // A form, so it works before hydration too.
    await page.getByRole("button", { name: en.learn.play }).first().click();
    await choice;
    await expect(page).toHaveURL("/");
    await expect(
      page.getByRole("link", { name: new RegExp(en.nav.arcade) }),
    ).toBeVisible();
  });
}

// Spanish has more than 999 words, so its count reads with a separator.
test("the Spanish page groups its word count", async ({ page }) => {
  const meta = listPacks().find((p) => p.target.name === "Spanish");

  if (!meta) {
    throw new Error("No Spanish pack");
  }

  const { counts } = learnContent(await loadPack(meta.id));
  const words = new Intl.NumberFormat("en").format(counts.words);

  await page.goto(learnPath(meta.target.name));
  await expect(
    page.getByText(`${words} ${meta.target.name} words`),
  ).toBeVisible();
});

/**
 * A language game page (#895), opened from its language page: PLAY picks
 * the language and opens the game's ready screen. Avalanche run, as it
 * needs no voice on the test browsers.
 */
test("a language page's game page leads into that game", async ({ page }) => {
  const name = en.modes["typing-race"];

  await page.goto(learnPath("Korean"));
  await page.getByRole("link", { name: new RegExp(name, "i") }).click();
  await expect(page).toHaveURL("/learn/korean/avalanche-run");
  await expect(
    page.getByRole("heading", { level: 1, name: name.toUpperCase() }),
  ).toBeVisible();
  await expect(page).toHaveTitle(new RegExp(`^${name}: a Korean typing game`));
  const choice = page.waitForResponse(
    async (r) =>
      (await r.headerValue("set-cookie"))?.includes(`${PACK_COOKIE}=ko-en`) ===
      true,
  );

  // A form, so it works before hydration too.
  await page.getByRole("button", { name: en.learn.play }).first().click();
  await choice;
  await expect(page).toHaveURL("/arcade/avalanche-run");
  await expect(page.getByRole("button", { name: en.start })).toBeVisible();
});

test("Ticket office's page shows what travellers ask for", async ({ page }) => {
  await page.goto("/learn/spanish/ticket-office");
  await expect(
    page.getByRole("heading", { name: en.learn.ticketHeading }),
  ).toBeVisible();
});

test("a game with no page shows the 404 page", async ({ page }) => {
  await page.goto("/learn/korean/nope");
  await expect(
    page.getByRole("heading", { name: en.notFound.title }),
  ).toBeVisible();
});
