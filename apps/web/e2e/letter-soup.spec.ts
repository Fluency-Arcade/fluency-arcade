import { GAME_NAME } from "@fluency-arcade/core/config/game";
import { LETTER_SOUP } from "@fluency-arcade/core/config/letterSoup";
import {
  dailySeed,
  dailyWords,
} from "@fluency-arcade/core/features/letter-soup/soupDaily";
import { startSoupDraw } from "@fluency-arcade/core/features/letter-soup/soupDraw";
import type { Bowl } from "@fluency-arcade/core/features/letter-soup/soupRun";
import type { Difficulty } from "@fluency-arcade/core/game/types";
import { en } from "@fluency-arcade/core/i18n/en";
import { withoutClarifier } from "@fluency-arcade/core/lib/matching";
import { seededRandom } from "@fluency-arcade/core/lib/random";
import { loadPack } from "@fluency-arcade/core/packs/index";
import { expect, type Page } from "@playwright/test";

import { chip } from "./fixtures/chips";
import { band, fastForwardTo, gameOver, hearts } from "./fixtures/duel";
import { PACK, test } from "./fixtures/guest";
import { expectHydrated } from "./fixtures/hydration";
import { t } from "./fixtures/text";

/**
 * Letter soup (#1290): the day's first run is TODAY'S BOWL, the same pots
 * for every player that UTC day, so the tests fix the day and know each
 * pot's letters and where its words hide. Played as a guest.
 */

/** The UTC day every test plays on, at noon. */
const DAY = "2026-03-05";
const NOON = new Date(`${DAY}T12:00:00Z`);

/** Longer than any bowl's time, then one beat of the run clock: TIME UP. */
const BOWL_MS = LETTER_SOUP.pots.normal.timeMs + 200;

/** TODAY'S BOWL's first `count` bowls on DAY at `difficulty`, as every player is dealt them. */
async function todaysBowls(difficulty: Difficulty, count: number) {
  const pack = await loadPack(PACK);
  const draw = startSoupDraw(
    pack,
    difficulty,
    dailyWords(pack),
    seededRandom(dailySeed(PACK, DAY, difficulty)),
  );

  return Array.from({ length: count }, () => draw.next());
}

/** The pot's letters once a bowl is dealt, in rows. */
const letters = (page: Page, side: number) =>
  page
    .getByRole("group", { name: t("letterSoup.potAria", { side }) })
    .getByRole("button");

/** A bowl's clues, in the pot's order. */
const clues = (page: Page) =>
  page
    .getByRole("list", { name: en.letterSoup.cluesLabel })
    .getByRole("listitem");

/** The ticks of the clues whose words are found. */
const found = (page: Page) =>
  clues(page).getByText(en.letterSoup.clueFound, { exact: true });

/** Two letters in a row that no hidden word starts and ends on: a wrong pick. */
function wrongPick({ pot }: Bowl): [number, number] {
  const hides = (from: number, to: number) =>
    pot.placed.some((p) => p.cells[0] === from && p.cells.at(-1) === to);

  for (let from = 0; from + 1 < pot.side; from++) {
    if (!hides(from, from + 1)) {
      return [from, from + 1];
    }
  }

  throw new Error("Every pair of the first row is a hidden word.");
}

/** Opens Letter soup on DAY with a share sheet (a phone) or only the clipboard (a desktop), both kept in `window.e2eShared`. */
async function openSoup(page: Page, sheet: boolean) {
  await page.clock.install({ time: NOON });
  await page.addInitScript((hasSheet) => {
    const shared: string[] = [];
    const keep = (how: string) => (text: string) => {
      shared.push(`${how}\n${text}`);

      return Promise.resolve();
    };
    const sheetOf = keep("sheet");

    Object.assign(window, { e2eShared: shared });
    Object.defineProperty(navigator, "share", {
      value: hasSheet
        ? (data: { text?: string }) => sheetOf(data.text ?? "")
        : undefined,
      configurable: true,
    });
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: keep("copied") },
      configurable: true,
    });
  }, sheet);
  await page.goto("/arcade/letter-soup");
  await expectHydrated(page.getByRole("button", { name: en.start }));
}

/** What SHARE sent last: how (`sheet` or `copied`), then the text. */
const lastShared = (page: Page) =>
  page.evaluate(() =>
    "e2eShared" in window && Array.isArray(window.e2eShared)
      ? String(window.e2eShared.at(-1))
      : "",
  );

test("TODAY'S BOWL: the day's pot found by keyboard up to BOWL 2, then the run lost and shared, and an ordinary run after it", async ({
  page,
  baseURL,
  isMobile,
}) => {
  const [first, second, third, fourth] = await todaysBowls("normal", 4);
  const { side } = LETTER_SOUP.pots.normal;
  const cells = letters(page, side);
  const sign = page.getByText(en.letterSoup.todaysBowl);

  await openSoup(page, isMobile);
  await expect(sign).toBeVisible();
  // Paused before START, as Avalanche run's test is: from here the clock only
  // moves when the test moves it, so a band stays up until it is read. The
  // ready screen runs no clock, and no runner takes a minute to get here.
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 60_000));
  await page.getByRole("button", { name: en.start }).click();

  // The countdown, then the lid lifts on the day's first pot.
  await fastForwardTo(page, cells.first());
  await expect(cells).toHaveText(first.pot.letters);
  await expect(clues(page)).toHaveCount(first.rounds.length);

  // A phone taps a letter; a keyboard walks the pot's focus there with the arrow keys and presses Enter.
  let at = 0;
  const press = async (cell: number) => {
    if (isMobile) {
      await cells.nth(cell).click();

      return;
    }

    const rows = Math.floor(cell / side) - Math.floor(at / side);
    const columns = (cell % side) - (at % side);

    for (let i = 0; i < Math.abs(rows); i++) {
      await page.keyboard.press(rows > 0 ? "ArrowDown" : "ArrowUp");
    }

    for (let i = 0; i < Math.abs(columns); i++) {
      await page.keyboard.press(columns > 0 ? "ArrowRight" : "ArrowLeft");
    }

    await expect(cells.nth(cell)).toBeFocused();
    await page.keyboard.press("Enter");
    at = cell;
  };

  if (!isMobile) {
    await expect(cells.first()).toBeFocused();
  }

  // Two letters that aren't a word: nothing is found and no heart breaks.
  const [from, to] = wrongPick(first);

  await press(from);
  await expect(cells.nth(from)).toHaveAttribute("aria-pressed", "true");
  await press(to);
  await expect(cells.nth(from)).toHaveAttribute("aria-pressed", "false");
  await expect(found(page)).toHaveCount(0);
  await expect(hearts(page, LETTER_SOUP.hearts)).toBeVisible();

  // Each word by its first letter, then its last: its clue is ticked and shows the word.
  for (const [i, placed] of first.pot.placed.entries()) {
    const { cells: word } = placed;

    await press(word[0]);
    await press(word[word.length - 1]);
    await expect(found(page)).toHaveCount(i + 1);
    await expect(clues(page).nth(i)).toContainText(
      withoutClarifier(first.rounds[i].reveal.text),
    );
  }

  // The last word clears the bowl: BOWL 2's band, then its pot.
  await expect(band(page, t("letterSoup.bowl", { n: 2 }))).toBeVisible();
  await page.clock.fastForward(LETTER_SOUP.bowlBandMs + 200);
  await expect(cells).toHaveText(second.pot.letters);
  const score = await page
    .getByRole("img", { name: new RegExp(`^${en.score} `) })
    .innerText();

  expect(Number(score)).toBeGreaterThan(LETTER_SOUP.bowlPoints);

  // Its time runs out: TIME UP, a heart breaks and every word left shows.
  await page.clock.fastForward(BOWL_MS);
  await expect(band(page, en.timeUp)).toBeVisible();
  await expect(hearts(page, LETTER_SOUP.hearts - 1)).toBeVisible();
  await expect(
    clues(page).getByText(en.letterSoup.clueLeft, { exact: true }),
  ).toHaveCount(second.rounds.length);

  // The next two bowls run out too, and the last heart ends the run.
  await page.clock.fastForward(LETTER_SOUP.timeUpMs + 200);
  await expect(cells).toHaveText(third.pot.letters);
  await page.clock.fastForward(BOWL_MS);
  await expect(hearts(page, LETTER_SOUP.hearts - 2)).toBeVisible();
  await page.clock.fastForward(LETTER_SOUP.timeUpMs + 200);
  await expect(cells).toHaveText(fourth.pot.letters);
  await page.clock.fastForward(BOWL_MS);
  await expect(hearts(page, 0)).toBeVisible();
  await page.clock.fastForward(LETTER_SOUP.timeUpMs + 200);

  const left = [second, third, fourth].map((b) => b.rounds.length);

  await expect(gameOver(page)).toContainText(
    t("letterSoup.result", { score, bowls: 1 }),
  );
  await expect(gameOver(page)).toContainText(
    t("letterSoup.leftInPot", { n: left.reduce((a, b) => a + b, 0) }),
  );
  await expect(gameOver(page)).toContainText(t("letterSoup.day", { n: 1 }));
  // The sign still names the run that was played.
  await expect(sign).toBeVisible();

  // SHARE: the result as text, in the share sheet on a phone, else copied.
  const copied = gameOver(page).getByText(en.letterSoup.copied);

  await gameOver(page)
    .getByRole("button", { name: en.letterSoup.share })
    .click();
  await expect
    .poll(() => lastShared(page))
    .toBe(
      [
        isMobile ? "sheet" : "copied",
        `${GAME_NAME.toUpperCase()} · LETTER SOUP`,
        "SPANISH · MAR 5 · NORMAL",
        "🟩".repeat(first.rounds.length),
        ...left.map((n) => "🟥".repeat(n)),
        `1 BOWL · ${first.rounds.length} WORDS · DAY 1`,
        new URL("/learn/spanish/letter-soup", baseURL).href,
      ].join("\n"),
    );

  if (isMobile) {
    await expect(copied).toBeHidden();
  } else {
    // COPIED for two seconds, then SHARE again.
    await expect(copied).toBeVisible();
    await page.clock.fastForward(LETTER_SOUP.copiedMs);
    await expect(copied).toBeHidden();
  }

  // The day's bowl is done here: START plays an ordinary run, under the streak's sign.
  // DAY 1 shows once: on the stall's sign here, not also in the HUD, its place on a short screen.
  await gameOver(page).getByRole("button", { name: en.start }).click();
  await expect(gameOver(page)).toBeHidden();
  await expect(
    page.getByText(t("letterSoup.day", { n: 1 })).filter({ visible: true }),
  ).toHaveCount(1);
  await expect(sign).toBeHidden();
  await expect(
    page.getByText(en.letterSoup.today, { exact: true }),
  ).toBeHidden();
});

test("EASY deals a smaller pot and shows each word beside its clue", async ({
  page,
  isMobile,
}) => {
  const [bowl] = await todaysBowls("easy", 1);
  const { side, words } = LETTER_SOUP.pots.easy;
  const difficulty = chip(page, en.difficulty.label);

  await openSoup(page, isMobile);
  // NORMAL, HARD, then round to EASY.
  await difficulty.click();
  await difficulty.click();
  await expect(difficulty).toHaveAccessibleName(/EASY/);
  await page.getByRole("button", { name: en.start }).click();

  await fastForwardTo(page, letters(page, side).first());
  await expect(letters(page, side)).toHaveText(bowl.pot.letters);
  await expect(clues(page)).toHaveCount(words);

  for (const [i, round] of bowl.rounds.entries()) {
    await expect(clues(page).nth(i)).toContainText(
      withoutClarifier(round.reveal.text),
    );
  }
});
