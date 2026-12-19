import { randomUUID } from "node:crypto";

import { STORY_GAME_IDS } from "@fluency-arcade/core/config/game";
import { en } from "@fluency-arcade/core/i18n/en";
import type { Page } from "@playwright/test";
import { expect } from "@playwright/test";

import * as schema from "../src/server/schema";
import { PACK, test } from "./fixtures/guest";
import { expectHydrated } from "./fixtures/hydration";
import { test as signedIn, testDb } from "./fixtures/signedIn";

/**
 * A click on Stik plays a random reaction (#626).
 */

/**
 * The Stik on screen, by the pose he shows (he's hidden from screen readers);
 * the router keeps the pages before it, hidden, with their own Stik.
 */
const stik = (page: Page) =>
  page.locator("[data-pose]").filter({ visible: true });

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

test("a game screen's bar has no Stik: BACK and the sound button only (#924)", async ({
  page,
}) => {
  await page.goto("/arcade/word-strike");
  await expect(page.getByRole("button", { name: en.start })).toBeVisible();
  // Word Strike has no scene, so the bar was its only Stik.
  await expect(stik(page)).toHaveCount(0);
});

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

const untriedLine = (game: string) => en.coach.untried.replace("{game}", game);

signedIn(
  "the hub's not-tried-yet tip skips a locked game, and names it once its scene is cleared (#793)",
  async ({ page, signedIn: player }) => {
    const at = new Date();
    const played = {
      userId: player.id,
      packId: PACK,
      score: 1,
      stageReached: 1,
      rounds: 1,
      startedAt: at,
      endedAt: at,
    };

    // Played, but only a practice game: every ARCADE game is untried, and all three locked.
    await testDb
      .insert(schema.duel)
      .values({ ...played, id: randomUUID(), minigameId: "word-strike" });
    await page.goto("/");
    await expect(
      page.getByRole("status").filter({ hasText: en.coach.nudge }),
    ).toBeAttached();

    // The café scene cleared on EASY unlocks Dance-off, the first untried game open.
    await testDb.insert(schema.duel).values({
      ...played,
      id: randomUUID(),
      minigameId: STORY_GAME_IDS.easy,
      mode: "story",
      sceneId: "cafe",
      stageReached: 99,
    });
    await page.reload();
    await expect(
      page
        .getByRole("status")
        .filter({ hasText: untriedLine(en.modes.listening) }),
    ).toBeAttached();
  },
);
