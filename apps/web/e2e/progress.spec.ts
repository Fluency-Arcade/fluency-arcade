import { PRACTICE_MIN_MISSED, RULES } from "@fluency-arcade/core/config/game";
import { HAS_CONTENT } from "@fluency-arcade/core/game/minigames/shared/content";
import type { MinigameId } from "@fluency-arcade/core/game/minigames/shared/ids";
import { en } from "@fluency-arcade/core/i18n/en";
import { withoutClarifier } from "@fluency-arcade/core/lib/matching";
import meta from "@fluency-arcade/core/packs/es-en/meta.json";
import { expect } from "@playwright/test";

import { meaningsOf } from "./fixtures/answers";
import { setChip } from "./fixtures/chips";
import { hearts, openGameFromHub, playToGameOver } from "./fixtures/duel";
import { lastSaid } from "./fixtures/heard";
import { seedHistory, WORDS, wrong } from "./fixtures/history";
import { expectHydrated } from "./fixtures/hydration";
import { accountChip, test } from "./fixtures/signedIn";
import { t } from "./fixtures/text";
import { wordRow } from "./fixtures/wordbook";

test("a game's misses go into the Wordbook", async ({ page, isMobile }) => {
  test.slow(
    isMobile,
    "A whole game, then the Wordbook and an opened row: past 30s on a CI phone",
  );
  const picks = page
    .getByRole("group", { name: en.listening.meaningPicksLabel })
    .getByRole("button");

  await page.goto("/");
  // The loaded hub, not its loading state: a card tapped as one replaces the other is lost (#1272).
  await expect(accountChip(page)).toBeVisible();
  await openGameFromHub(page, en.modes.listening);
  await setChip(page, en.difficulty.label, en.difficulty.names.easy);
  await page.getByRole("button", { name: en.start }).click();
  await expect(picks.first()).toBeEnabled();

  // The word the fake voice said, picked wrong. The round says it from a
  // timer, after the four open; until then the last thing said can be the
  // silent speech unlock (" ").
  await expect
    .poll(async () => meaningsOf(await lastSaid(page)))
    .not.toEqual([]);
  const word = await lastSaid(page);
  const meanings = meaningsOf(word);
  const right = new Set(meanings.map(withoutClarifier));
  const shown = (await picks.allInnerTexts()).map((s) =>
    withoutClarifier(s.replace(/^\d\s*/, "").trim()),
  );

  await picks.nth(shown.findIndex((text) => !right.has(text))).click();
  await expect(hearts(page, RULES.startHearts - 1)).toBeVisible();
  await playToGameOver(page, RULES.startHearts - 1);

  await page.getByRole("link", { name: en.wordbook.gameOverLink }).click();

  // Any of the word's meanings: the row names the word and one of them.
  const row = wordRow(
    page,
    meanings.map((meaning) => `${word} ${meaning}`),
  );

  await expect(row).toContainText(en.wordbook.missedMeta);
  await row.click();
  await expect(page.getByText(en.wordbook.card.howWell)).toBeVisible();
});

// Every minigame played, so the missed words are Stik's only hub tip that
// applies, whatever the day's rotation.
test("the practice chooser locks a way with too few misses, and its name says why", async ({
  page,
  signedIn,
}) => {
  const missed = WORDS.slice(0, 3);
  const others = (Object.keys(HAS_CONTENT) as MinigameId[]).filter(
    (id) => id !== "word-strike",
  );

  await seedHistory(signedIn.id, [
    ...others.map((minigameId) => ({ daysAgo: 1, rounds: [], minigameId })),
    { daysAgo: 1, rounds: missed.map((w) => wrong(w)) },
  ]);
  await page.goto("/");
  const practise = page.getByRole("button", { name: en.practice.button });

  await expectHydrated(practise);
  await practise.click();

  const chooser = page.getByRole("dialog", { name: en.practice.chooserTitle });
  const locked = chooser.getByRole("button", {
    name: t("practice.wayOffAria", {
      way: t("practice.directionWay", {
        from: meta.base.name,
        to: meta.target.name,
      }),
      n: missed.length,
      need: PRACTICE_MIN_MISSED,
    }),
  });

  // Disabled and dimmed, with no note saying why: its accessible name says it (#944).
  await expect(locked).toBeDisabled();
  await expect(locked).toHaveText(new RegExp(`^[^0-9]*${missed.length}\\s*$`));
});
