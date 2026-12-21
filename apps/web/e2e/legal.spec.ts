import { test as base } from "@playwright/test";
import { expect } from "@playwright/test";

/** A first visit, signed out, as the store reviewer opens the link. */
const test = base;

test("the Privacy Policy's deletion section is at the delete-account URL the stores get", async ({
  page,
}) => {
  // Google Play's Data safety gets this URL (`apps/mobile/store/privacy.md`).
  await page.goto("/privacy#deleting-your-data");

  const section = page.locator("#deleting-your-data");

  await expect(section).toHaveText("Keeping and deleting your data");
  await expect(section).toBeInViewport();
});
