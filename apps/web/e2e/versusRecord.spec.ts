import { randomUUID } from "node:crypto";

import { en } from "@fluency-arcade/core/i18n/en";
import { expect, type Page } from "@playwright/test";

import * as schema from "../src/server/schema";
import { test, testDb, type TestPlayer } from "./fixtures/signedIn";
import { t } from "./fixtures/text";

/**
 * The VERSUS RECORD's head-to-head, read from matches written straight to
 * the test database, so no room or realtime is needed.
 */

/** A rival account, made straight in the test database. */
async function newRival(name: string) {
  const id = randomUUID();

  await testDb.insert(schema.user).values({
    id,
    name,
    email: `${id}@e2e.invalid`,
    emailVerified: true,
  });

  return id;
}

/** A finished Typing race the player sat in as PLAYER 1: won, or drawn. */
async function race(player: TestPlayer, rivalId: string, end: "won" | "draw") {
  await testDb.insert(schema.versusMatch).values({
    roomId: randomUUID(),
    match: 1,
    minigame: "typing-race",
    p1UserId: player.id,
    p1Name: player.name,
    p2UserId: rivalId,
    p2Name: "RIVAL",
    winner: end === "won" ? "p1" : null,
    reason: end === "won" ? "hearts" : "draw",
    p1Hearts: 0,
    p2Hearts: 0,
    endedAt: new Date(),
  });
}

/** The head-to-head list in the FULL RECORD dialog. */
async function headToHead(page: Page) {
  await page.goto("/versus");
  await page.getByRole("button", { name: en.versusArea.fullRecord }).click();

  return page
    .getByRole("dialog", { name: en.versusRecord.title })
    .getByRole("region", { name: en.versusRecord.headToHead });
}

test("a head-to-head row counts drawn Typing races", async ({
  page,
  signedIn,
}) => {
  const rival = await newRival("Sam");

  await race(signedIn, rival, "won");
  await race(signedIn, rival, "draw");

  await expect(await headToHead(page)).toContainText(
    t("versusRecord.wonLostDrawn", { won: 1, lost: 0, drawn: 1 }),
  );
});

test("a rival only drawn with gets a head-to-head row", async ({
  page,
  signedIn,
}) => {
  await race(signedIn, await newRival("Sam"), "draw");

  const rows = await headToHead(page);

  await expect(rows).toContainText(
    t("versusRecord.wonLostDrawn", { won: 0, lost: 0, drawn: 1 }),
  );
  await expect(rows).not.toContainText(en.versusRecord.headToHeadNone);
});

test("a head-to-head row with no draw leaves DRAWN out", async ({
  page,
  signedIn,
}) => {
  await race(signedIn, await newRival("Sam"), "won");

  const rows = await headToHead(page);

  await expect(rows).toContainText(
    t("versusRecord.wonLost", { won: 1, lost: 0 }),
  );
  await expect(rows).not.toContainText(en.versusRecord.drawn);
});
