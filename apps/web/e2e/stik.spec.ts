import { randomUUID } from "node:crypto";

import { en } from "@fluency-arcade/core/i18n/en";
import type { Page } from "@playwright/test";
import { expect } from "@playwright/test";

import * as schema from "../src/server/schema";
import { targetFor } from "./fixtures/answers";
import { band, prompt } from "./fixtures/duel";
import { PACK, test } from "./fixtures/guest";
import { expectHydrated } from "./fixtures/hydration";
import { startPractice } from "./fixtures/practice";
import { test as signedIn, testDb } from "./fixtures/signedIn";

/**
 * A click on Stik plays a random reaction (#626), and in a duel leaves the
 * answer box with focus and gives way to the game's reactions.
 */

/**
 * The Stik on screen, by the pose he shows (he's hidden from screen readers);
 * the router keeps the pages before it, hidden, with their own Stik.
 */
const stik = (page: Page) =>
  page.locator("[data-pose]").filter({ visible: true });

/** A tap's reaction: any pose but idle and wait. */
const REACTION = /^(wave|cheer|right|shrug|dizzy|miss)$/;

test("a click on the hub's Stik plays a reaction, a new one each time", async ({
  page,
}) => {
  // Every random pick takes the last choice, so the reactions are known:
  // miss, then dizzy, as the same one never plays twice in a row.
  await page.addInitScript(() => {
    Math.random = () => 0.99;
  });
  await page.goto("/");
  const hubStik = stik(page);

  // The coach's tip typed out, so his own pose stays put.
  await expect(page.locator('[data-phase="done"]')).toBeVisible();
  await expectHydrated(hubStik);
  await hubStik.click();
  await expect(hubStik).toHaveAttribute("data-pose", "miss");
  await hubStik.click();
  await expect(hubStik).toHaveAttribute("data-pose", "dizzy");
});

signedIn(
  "a click on Stik mid-duel keeps the answer box's focus, and a right answer's reaction replaces his",
  async ({ page, signedIn: player }) => {
    const input = page.getByRole("textbox", { name: en.inputLabel });

    await startPractice(page, player.id, "word-strike");
    await expect(input).toBeEnabled();
    await expect(input).toBeFocused();
    const answer = targetFor(await prompt(page).innerText());

    await input.pressSequentially(answer.slice(0, 1));
    await stik(page).click();
    await expect(stik(page)).toHaveAttribute("data-pose", REACTION);
    await expect(input).toBeFocused();

    // Typed straight on, without clicking back into the box.
    await page.keyboard.type(answer.slice(1));
    await expect(input).toHaveValue(answer);
    await page.keyboard.press("Enter");
    // A practice duel's items were all missed: a right answer is a comeback.
    await expect(band(page, en.comeback)).toBeVisible();
    await expect(stik(page)).toHaveAttribute("data-pose", "right");
  },
);

/**
 * An account in PACK that has played every ARCADE minigame (so no "not
 * tried yet" tip) and keeps these bests, and nothing else Stik would name:
 * the best tip, when it applies, is the hub's only tip.
 */
async function seedBests(userId: string, bests: Record<string, number>) {
  const at = new Date();

  await testDb.insert(schema.duel).values(
    ["typing-race", "listening", "numbers"].map((minigameId) => ({
      id: randomUUID(),
      userId,
      packId: PACK,
      minigameId,
      score: 1,
      stageReached: 1,
      rounds: 1,
      startedAt: at,
      endedAt: at,
    })),
  );
  await testDb.insert(schema.bestScore).values(
    Object.entries(bests).map(([minigameId, score]) => ({
      userId,
      packId: PACK,
      minigameId,
      score,
    })),
  );
}

const bestLine = (game: string, n: number) =>
  en.coach.best.replace("{game}", game).replace("{n}", String(n));

signedIn(
  "the hub's best tip names an ARCADE game, never a practice game, and PLAY opens it",
  async ({ page, signedIn: player }) => {
    await seedBests(player.id, {
      "word-strike": 900,
      "typing-race": 500,
      listening: 300,
    });
    await page.goto("/");

    const coach = page
      .getByRole("status")
      .filter({ hasText: bestLine(en.modes.listening, 300) })
      .locator("..");

    await expect(coach).toBeVisible();
    await coach.getByRole("link", { name: en.coach.play }).click();
    await expect(page).toHaveURL(/\/arcade\/dance-off$/);
  },
);

signedIn(
  "with only practice-game and Avalanche run bests, the hub gives no best tip",
  async ({ page, signedIn: player }) => {
    await seedBests(player.id, { "word-strike": 900, "typing-race": 500 });
    await page.goto("/");

    await expect(
      page.getByRole("status").filter({ hasText: en.coach.nudge }),
    ).toBeAttached();
    await expect(
      page.getByRole("status").filter({ hasText: en.modes["word-strike"] }),
    ).toHaveCount(0);
  },
);
