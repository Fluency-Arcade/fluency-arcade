import { RULES } from "@fluency-arcade/core/config/game";
import { redPenGaps } from "@fluency-arcade/core/features/red-pen/redPenRounds";
import { en } from "@fluency-arcade/core/i18n/en";
import { loadPack } from "@fluency-arcade/core/packs/index";
import { GAP_MARKER } from "@fluency-arcade/core/packs/types";
import { expect, type Locator, type Page } from "@playwright/test";

import { setChip } from "./fixtures/chips";
import {
  band,
  fastForwardTo,
  gameOver,
  hearts,
  runOutFuse,
} from "./fixtures/duel";
import { PACK, test } from "./fixtures/guest";
import { expectHydrated } from "./fixtures/hydration";
import { allGood, liveTile, onBoard, ownText, tiles } from "./fixtures/redPen";

/**
 * Red pen (#1308): a sentence on the chalkboard, one word of it wrong or
 * none. The tests read the tiles and the note, find the sentence in the
 * pack, and so know which tile is wrong. Played as a guest, by the keyboard
 * on a desktop and by taps on a phone.
 */

/** HARD's three options for the fix. */
const fixes = (page: Page) =>
  page.getByRole("group", { name: en.redPen.fixAria }).getByRole("button");

/** Presses `key` on a desktop; taps `control` on a phone, which has no keys. */
async function press(
  page: Page,
  isMobile: boolean,
  key: string,
  control: Locator,
) {
  await (isMobile ? control.click() : page.keyboard.press(key));
}

/** Taps the tile at `index`: its number key, or a finger. */
const tapTile = (page: Page, isMobile: boolean, index: number) =>
  press(page, isMobile, String(index + 1), tiles(page).nth(index));

/** The ready screen at `difficulty`, then START and the countdown, up to the first sentence. */
async function startRun(
  page: Page,
  difficulty: keyof typeof en.difficulty.names = "normal",
) {
  await page.goto("/arcade/red-pen");
  await expectHydrated(page.getByRole("button", { name: en.start }));
  await setChip(page, en.difficulty.label, en.difficulty.names[difficulty]);
  await page.getByRole("button", { name: en.start }).click();
  await fastForwardTo(page, liveTile(page));

  return redPenGaps(await loadPack(PACK));
}

/** After an outcome's band, on to the next sentence. */
async function nextSentence(page: Page, label: string) {
  await expect(band(page, label)).toBeVisible();
  await fastForwardTo(page, liveTile(page));
}

test("a round of each kind, then game over with the sentences to review", async ({
  page,
  isMobile,
}) => {
  const gaps = await startRun(page);
  const full = RULES.startHearts;
  const seen = { spotted: false, passed: false };

  // Focus starts on the sentence's first tile, so Tab and the arrow keys go from there.
  await expect(tiles(page).first()).toBeFocused();

  // Right answers first: the wrong word tapped, and a right sentence passed with ALL GOOD. One sentence in four is right.
  for (let i = 0; i < 12 && !(seen.spotted && seen.passed); i++) {
    const { wrong } = await onBoard(page, gaps);

    if (wrong === null) {
      await press(page, isMobile, "0", allGood(page));
      await expect(page.getByText(en.redPen.nothingWrong)).toBeAttached();
      seen.passed = true;
    } else {
      await tapTile(page, isMobile, wrong);
      // The ring's right form, over the tile.
      await expect(
        tiles(page).nth(wrong).getByText(en.redPen.shouldBe),
      ).toBeAttached();
      seen.spotted = true;
    }

    await nextSentence(page, en.correct);
    await expect(hearts(page, full)).toBeVisible();
  }

  expect(seen).toEqual({ spotted: true, passed: true });

  // A wrong tap: a tile that isn't the mistake, or any tile of a right sentence.
  const first = await onBoard(page, gaps);
  const miss = first.wrong === 0 ? 1 : 0;

  await tapTile(page, isMobile, miss);
  await expect(
    tiles(page).nth(miss).getByText(en.redPen.youTapped),
  ).toBeAttached();
  await expect(hearts(page, full - 1)).toBeVisible();
  await nextSentence(page, en.wrong);

  // The time runs out.
  await runOutFuse(page, full - 2);
  await fastForwardTo(page, liveTile(page));

  // ALL GOOD on a wrong sentence, or a tap on a right one: the last heart.
  const last = await onBoard(page, gaps);

  if (last.wrong === null) {
    await tapTile(page, isMobile, 0);
  } else {
    await press(page, isMobile, "0", allGood(page));
  }

  await fastForwardTo(page, gameOver(page));

  // Game over: START has the focus, and each miss is listed with its right sentence.
  await expect(
    gameOver(page).getByRole("button", { name: en.start }),
  ).toBeFocused();
  await expect(page.getByRole("heading", { name: en.toReview })).toBeVisible();
  await expect(
    page.getByText(first.gap.sentence.replace(GAP_MARKER, first.gap.answer)),
  ).toBeVisible();
});

test("HARD: the wrong word spotted, its fix is picked from the gap's three options", async ({
  page,
  isMobile,
}) => {
  const gaps = await startRun(page, "hard");
  const full = RULES.startHearts;

  /** Plays right sentences away until a wrong one is up, taps its wrong word, and returns its gap with the fix step showing. */
  async function spotNext() {
    for (let i = 0; i < 4; i++) {
      const { gap, wrong } = await onBoard(page, gaps);

      if (wrong !== null) {
        await tapTile(page, isMobile, wrong);
        // The three options take ALL GOOD's place; no band yet.
        await expect(fixes(page)).toHaveCount(3);
        await expect(allGood(page)).toHaveCount(0);

        return gap;
      }

      await press(page, isMobile, "0", allGood(page));
      await nextSentence(page, en.correct);
    }

    throw new Error("Four sentences in a row were right.");
  }

  /** Picks the option reading `text`: its number key, or a finger. */
  async function pick(text: string) {
    const options = (await fixes(page).allInnerTexts()).map(ownText);
    const at = options.indexOf(text);

    await press(page, isMobile, String(at + 1), fixes(page).nth(at));
  }

  // The right fix: the round is won.
  const won = await spotNext();

  await pick(won.answer);
  await nextSentence(page, en.correct);
  await expect(hearts(page, full)).toBeVisible();
  // ALL GOOD is back in its place.
  await expect(allGood(page)).toBeVisible();

  // A wrong fix: a miss, though the word was spotted.
  const lost = await spotNext();

  await pick(lost.options.find((o) => o !== lost.answer) ?? "");
  await expect(band(page, en.wrong)).toBeVisible();
  await expect(hearts(page, full - 1)).toBeVisible();
});

test("EASY: every sentence is wrong, and ALL GOOD stays greyed", async ({
  page,
  isMobile,
}) => {
  const gaps = await startRun(page, "easy");

  for (let i = 0; i < 4; i++) {
    const { wrong } = await onBoard(page, gaps);

    expect(wrong).not.toBeNull();
    await expect(allGood(page)).toHaveAttribute("aria-disabled", "true");
    // Pressing it does nothing: the sentence stays up, no heart breaks. A greyed button takes no real tap, so a phone gets the click itself.
    await (isMobile
      ? allGood(page).dispatchEvent("click")
      : page.keyboard.press("0"));
    await expect(liveTile(page)).toBeVisible();
    await expect(hearts(page, RULES.startHearts)).toBeVisible();

    await tapTile(page, isMobile, wrong ?? 0);
    await nextSentence(page, en.correct);
  }
});

test("START at game over deals a new run with every heart back", async ({
  page,
}) => {
  await startRun(page);

  for (let left = RULES.startHearts - 1; left >= 0; left--) {
    await runOutFuse(page, left);
  }

  await expect(gameOver(page)).toBeVisible();
  await gameOver(page).getByRole("button", { name: en.start }).click();
  await expect(gameOver(page)).toBeHidden();
  await expect(hearts(page, RULES.startHearts)).toBeVisible();
  await fastForwardTo(page, liveTile(page));
});
