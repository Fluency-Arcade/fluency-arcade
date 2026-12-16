import { fuseForStage } from "@fluency-arcade/core/config/game";
import { beatsPerMinute } from "@fluency-arcade/core/game/minigames/listening/danceOff";
import { en } from "@fluency-arcade/core/i18n/en";
import { expect, type Page } from "@playwright/test";

import { setChip } from "./fixtures/chips";
import { openGame } from "./fixtures/duel";
import { test } from "./fixtures/guest";
import { t } from "./fixtures/text";

/**
 * Difficulty sets time as well as words (#858): Dance-off's beat follows the
 * answer kind and the difficulty, on the ready screen and in the first round.
 * Played as a guest.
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
