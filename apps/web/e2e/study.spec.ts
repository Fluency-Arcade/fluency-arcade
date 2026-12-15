import { en } from "@fluency-arcade/core/i18n/en";
import { expect, type Page } from "@playwright/test";

import { seedHistory, WORDS, wrong } from "./fixtures/history";
import { expectHydrated } from "./fixtures/hydration";
import { test } from "./fixtures/signedIn";
import { t } from "./fixtures/text";

/**
 * Study mode's flashcards (#764): a DUE session flips each card and rates
 * it, an AGAIN card comes back in the session, and the session's ratings
 * go to word history, so the DUE deck empties. The guest's sign-in ask is
 * in `account-only.spec.ts`.
 */

const deck = (page: Page, name: string) =>
  page.getByRole("region", { name, exact: true });

/** Flip the card shown with Space, check its answer, and rate it by its number key. */
async function flipAndRate(page: Page, target: string, key: string) {
  await page.keyboard.press("Space");
  await expect(page.getByText(en.study.answer)).toBeVisible();
  await expect(page.getByRole("main")).toContainText(target);
  await expect(
    page.getByRole("group", { name: en.study.rateGroup }).getByRole("button"),
  ).toHaveCount(4);
  await page.keyboard.press(key);
}

test("a DUE session rates each card, brings AGAIN back, and empties the deck", async ({
  page,
  signedIn,
}) => {
  const [first, second] = [WORDS[3], WORDS[4]];

  // Missed in Word Strike with the meaning shown: due English → target.
  await seedHistory(signedIn.id, [
    { daysAgo: 1, rounds: [wrong(first), wrong(second)] },
  ]);
  await page.goto("/study");

  const direction = page.getByRole("switch", {
    name: en.directionSwitch,
  });

  await expectHydrated(direction);
  await direction.click();
  await expect(direction).toHaveAttribute("aria-checked", "false");

  const due = deck(page, en.study.sets.due);

  await expect(due).toContainText(t("study.dueNow", { n: 2 }));
  await due
    .getByRole("button", { name: t("study.studyCount", { n: 2 }) })
    .click();

  // The most recently missed comes first; its meaning is on the front.
  await expect(
    page.getByRole("heading", {
      name: t("study.sessionTitle", { set: en.study.sets.due }),
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", {
      name: t("study.flipAria", { prompt: second.base[0] }),
    }),
  ).toBeVisible();
  // The card count is heard by its label, not as "1 / 2".
  await expect(
    page.getByRole("img", { name: t("study.countAria", { n: 1, total: 2 }) }),
  ).toBeVisible();
  await flipAndRate(page, second.target, "1");
  await flipAndRate(page, first.target, "3");
  // Fewer than 3 others were left, so the AGAIN card comes back last.
  await flipAndRate(page, second.target, "4");

  const end = page.getByRole("region", {
    name: t("study.end.title", { set: en.study.sets.due }),
  });

  await expect(end).toContainText(t("study.end.studied", { n: 2 }));
  // Each card counts once, by its first rating.
  await expect(
    end.getByRole("img", {
      name: t("study.end.barAria", { again: 1, hard: 0, good: 1, easy: 0 }),
    }),
  ).toBeVisible();
  await end.getByRole("button", { name: en.study.end.back }).click();

  await expect(due).toContainText(en.study.dueNone);
  await expect(
    deck(page, en.study.sets.new).getByRole("button", {
      name: t("study.studyCount", { n: 10 }),
    }),
  ).toBeVisible();
});
