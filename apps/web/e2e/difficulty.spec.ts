import { fuseForStage } from "@fluency-arcade/core/config/game";
import { gameHref } from "@fluency-arcade/core/game/gamePaths";
import { beatsPerMinute } from "@fluency-arcade/core/game/minigames/listening/danceOff";
import { en } from "@fluency-arcade/core/i18n/en";
import { expect, type Page } from "@playwright/test";

import { chip, chipName, setChip } from "./fixtures/chips";
import { openGame } from "./fixtures/duel";
import { test } from "./fixtures/guest";
import { lastSaid, numberDigits } from "./fixtures/heard";
import { expectHydrated } from "./fixtures/hydration";
import { t } from "./fixtures/text";

/**
 * Difficulty sets time as well as words (#858): Dance-off's beat follows the
 * answer kind and the difficulty, on the ready screen and in the first round.
 * Ticket office's sets its prompts (#867). Played as a guest.
 */

/** The BPM chip showing a round of `ms`. */
const beat = (page: Page, ms: number) =>
  page.getByText(t("danceOff.bpm", { bpm: beatsPerMinute(ms) }), {
    exact: true,
  });

test("Dance-off: typed sentences on EASY get a slower beat than on HARD", async ({
  page,
}) => {
  await openGame(page, en.modes.listening);
  await setChip(page, en.listening.textLabel, en.race.texts.sentences);
  await setChip(page, en.readyChips.answerByLabel, en.readyChips.answerBy.type);
  await setChip(page, en.difficulty.label, en.difficulty.names.hard);
  await expect(
    beat(page, fuseForStage("sentences-type", 1, "hard")),
  ).toBeVisible();

  await setChip(page, en.difficulty.label, en.difficulty.names.easy);
  const easy = beat(page, fuseForStage("sentences-type", 1, "easy"));

  await expect(easy).toBeVisible();
  await page.getByRole("button", { name: en.start }).click();
  await expect(
    page.getByRole("textbox", { name: en.listening.answerLabel }),
  ).toBeEditable();
  await expect(easy).toBeVisible();
});

test("Dance-off: words picked from four get a quicker beat than typed", async ({
  page,
}) => {
  await openGame(page, en.modes.listening);
  await setChip(page, en.listening.textLabel, en.race.texts.words);
  await setChip(page, en.difficulty.label, en.difficulty.names.normal);
  await setChip(page, en.readyChips.answerByLabel, en.readyChips.answerBy.type);
  await expect(beat(page, fuseForStage("words-type", 1))).toBeVisible();

  await setChip(page, en.readyChips.answerByLabel, en.readyChips.answerBy.pick);
  await expect(beat(page, fuseForStage("words-pick", 1))).toBeVisible();
});

/** Ticket office's first round at this difficulty, its digits as said: typed at HARD, picked at EASY (#1248), so it waits for the ticket's kind and the voice. */
async function firstTicket(page: Page, difficulty: string) {
  await setChip(page, en.difficulty.label, difficulty);
  await page.getByRole("button", { name: en.start }).click();
  await expect(
    page.getByText(en.numbers.kinds.time, { exact: true }),
  ).toBeVisible();
  await expect.poll(() => lastSaid(page)).not.toBe("");

  return numberDigits(page);
}

test("Ticket office: its own difficulty sets its prompts, is remembered and shows on its card", async ({
  page,
}) => {
  // Every random pick 0.1: a time at 2 o'clock, its minute set by the rules.
  await page.addInitScript(() => {
    Math.random = () => 0.1;
  });
  await openGame(page, en.modes.numbers);

  // HARD asks any minute from stage 1; EASY only whole, half and quarter hours.
  expect(await firstTicket(page, en.difficulty.names.hard)).toBe("0206");
  await page.reload();
  expect(await firstTicket(page, en.difficulty.names.easy)).toBe("0200");

  // Remembered for Ticket office only, and shown on its card.
  for (const [game, name] of [
    ["numbers", en.difficulty.names.easy],
    ["listening", en.difficulty.names.normal],
  ] as const) {
    await page.goto(gameHref(game));
    await expectHydrated(chip(page, en.difficulty.label));
    await expect(chip(page, en.difficulty.label)).toHaveAccessibleName(
      chipName(en.difficulty.label, name),
    );
  }

  await page.goto("/arcade");
  await expect(
    page.getByRole("link", { name: new RegExp(en.modes.numbers, "i") }),
  ).toContainText(en.difficulty.names.easy);
});
