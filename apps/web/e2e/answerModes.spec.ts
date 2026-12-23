import { WORDBIES } from "@fluency-arcade/core/config/game";
import { en } from "@fluency-arcade/core/i18n/en";
import { withoutClarifier } from "@fluency-arcade/core/lib/matching";
import { expect, type Locator, type Page } from "@playwright/test";

import { answersTo, meaningsOf, wrongFillings } from "./fixtures/answers";
import { expectSetting, howToChip, setChip } from "./fixtures/chips";
import { band, fastForwardTo, hearts, openGame } from "./fixtures/duel";
import { test } from "./fixtures/guest";
import { lastSaid, numberDigits } from "./fixtures/heard";

/**
 * More ways to answer (#839): ANSWER BY's PICK and BUILD, and Dance-off's
 * ANSWER IN, each set with its chip on a game's ready screen and remembered
 * per game in this browser. Played as a guest in Spanish.
 */

/** A phone-width page, where the answer rows have phone rules of their own (#860). */
const onPhone = (page: Page) => (page.viewportSize()?.width ?? 0) < 600;

/** How much of the page's width `row` spans. */
async function widthShare(page: Page, row: Locator) {
  const box = await row.boundingBox();

  return (box?.width ?? 0) / (page.viewportSize()?.width ?? 1);
}

/** Waits for a round's four answers on `row`, open to pick. */
async function live(row: Locator) {
  await expect(row.getByRole("button").first()).toBeEnabled();
  await expect(row.getByRole("button")).toHaveCount(4);
}

/**
 * Picks one of the four answers on `row` by its number key: the first that
 * `isRight` says is right, or with `right` false the first it says isn't.
 */
async function pick(
  page: Page,
  row: Locator,
  isRight: (text: string) => boolean,
  right = true,
) {
  // Each answer's text, without the number key drawn in its corner.
  const texts = (await row.getByRole("button").allInnerTexts()).map((s) =>
    withoutClarifier(s.replace(/^\d\s*/, "").trim()),
  );
  const at = texts.findIndex((text) => isRight(text) === right);

  expect(at, texts.join(" / ")).toBeGreaterThanOrEqual(0);
  await page.keyboard.press(String(at + 1));
}

test("Dance-off: PICK the word heard from four, then remembered", async ({
  page,
}) => {
  await openGame(page, en.modes.listening);
  await setChip(page, en.readyChips.answerByLabel, en.readyChips.answerBy.pick);
  await page.getByRole("button", { name: en.start }).click();

  const row = page.getByRole("group", { name: en.listening.picksLabel });

  await live(row);
  const first = await lastSaid(page);

  await pick(page, row, (text) => text === first);
  await expect(band(page, en.danceOff.right)).toBeVisible();

  await live(row);
  const said = await lastSaid(page);

  await pick(page, row, (text) => text === said, false);
  await expect(band(page, en.danceOff.miss)).toContainText(said);

  await openGame(page, en.modes.listening);
  await expectSetting(
    page,
    en.readyChips.answerByLabel,
    en.readyChips.answerBy.pick,
  );
});

test("Dance-off: ANSWER IN English, typed and picked", async ({ page }) => {
  await openGame(page, en.modes.listening);
  await setChip(page, en.readyChips.answerInLabel, "ENGLISH");
  const box = page.getByRole("textbox", { name: en.listening.meaningLabel });

  await page.getByRole("button", { name: en.start }).click();
  await expect(box).toBeEditable();
  await box.fill(withoutClarifier(meaningsOf(await lastSaid(page))[0] ?? ""));
  await box.press("Enter");
  await expect(band(page, en.danceOff.right)).toBeVisible();

  // PICK shows four meanings.
  await openGame(page, en.modes.listening);
  await setChip(page, en.readyChips.answerByLabel, en.readyChips.answerBy.pick);
  await page.getByRole("button", { name: en.start }).click();
  const row = page.getByRole("group", {
    name: en.listening.meaningPicksLabel,
  });

  await live(row);
  // The buttons are read without clarifiers, so the meanings are too.
  const meanings = meaningsOf(await lastSaid(page)).map(withoutClarifier);

  await pick(page, row, (text) => meanings.includes(text));
  await expect(band(page, en.danceOff.right)).toBeVisible();
});

test("Dance-off: PICK the sentence heard from four, the same sentence with one word changed", async ({
  page,
}) => {
  await openGame(page, en.modes.listening);
  await setChip(page, en.listening.textLabel, en.race.texts.sentences);
  await setChip(page, en.readyChips.answerByLabel, en.readyChips.answerBy.pick);
  await page.getByRole("button", { name: en.start }).click();

  const row = page.getByRole("group", { name: en.listening.picksLabel });

  await live(row);
  const said = await lastSaid(page);
  const options = (await row.getByRole("button").allInnerTexts()).map((s) =>
    s.replace(/^\d\s*/, "").trim(),
  );

  // The gap's own wrong fillers, filled in, are among the four (#965).
  expect(
    wrongFillings(said).some((wrong) =>
      wrong.every((w) => options.includes(w)),
    ),
    options.join(" / "),
  ).toBe(true);
  await pick(page, row, (text) => text === said);
  await expect(band(page, en.danceOff.right)).toBeVisible();
});

test("Dance-off: BUILD the sentence heard from its tiles, with UNDO", async ({
  page,
}) => {
  // A steady draw that says "¿Dónde está la llave?" first.
  await page.addInitScript(() => {
    Math.random = () => 0.019;
  });
  await openGame(page, en.modes.listening);
  await setChip(page, en.listening.textLabel, en.race.texts.sentences);
  await setChip(
    page,
    en.readyChips.answerByLabel,
    en.readyChips.answerBy.build,
  );
  await page.getByRole("button", { name: en.start }).click();

  const bank = page.getByRole("group", { name: en.sentence.tileRow });
  const built = page.getByRole("status", { name: en.listening.builtLabel });
  const tile = (word: string) =>
    bank.getByRole("button", { name: word, exact: true }).first();

  await expect(tile("llave")).toBeVisible();
  expect(await lastSaid(page)).toBe("¿Dónde está la llave?");

  // A word placed and taken back with UNDO.
  await tile("la").click();
  await expect(built).toHaveText("¿La");
  await page.getByRole("button", { name: en.listening.undoAria }).click();
  await expect(tile("la")).toBeVisible();

  for (const word of ["dónde", "está", "la", "llave"]) {
    await tile(word).click();
  }

  await expect(built).toHaveText("¿Dónde está la llave?");
  await page.getByRole("button", { name: en.sentence.check }).click();
  await expect(band(page, en.danceOff.right)).toBeVisible();

  // The next sentence built backwards is a miss.
  await expect(bank.getByRole("button").first()).toBeVisible();
  const tiles = (await bank.getByRole("button").allInnerTexts()).reverse();

  for (const word of tiles) {
    await tile(word).click();
  }

  await page.keyboard.press("Enter");
  await expect(band(page, en.danceOff.miss)).toBeVisible();
});

test("Ticket office: the ready ticket follows the difficulty, and EASY picks what they ask for from four (#1248)", async ({
  page,
}) => {
  await openGame(page, en.modes.numbers);
  // The blank ticket's answer row: four answers at EASY, the boxes at NORMAL and HARD.
  const readyPicks = page
    .getByRole("group", { name: en.numbers.answerLabel.time })
    .getByRole("button");

  await setChip(page, en.difficulty.label, en.difficulty.names.normal);
  await expect(readyPicks).toHaveCount(0);
  await setChip(page, en.difficulty.label, en.difficulty.names.easy);
  await expect(readyPicks).toHaveCount(4);
  await page.getByRole("button", { name: en.start }).click();

  const row = page.getByRole("main").getByRole("group").last();

  // The right answer is what was said, in the boxes' digits.
  await live(row);

  // On a phone the ticket spans the strip, and its four answers the ticket.
  if (onPhone(page)) {
    expect(await widthShare(page, row)).toBeGreaterThan(0.5);
  }

  const said = await numberDigits(page);

  await pick(page, row, (text) => text.replace(/\D/g, "") === said);
  await expect(page.getByText(en.numbers.paid)).toBeVisible();

  await live(row);
  const next = await numberDigits(page);

  await pick(page, row, (text) => text.replace(/\D/g, "") === next, false);
  await expect(page.getByText(en.numbers.void)).toBeVisible();
});

test("Ticket office: HOW TO PLAY follows the difficulty (#1248)", async ({
  page,
}) => {
  const dialog = page.getByRole("dialog");
  const step = (text: string) => dialog.getByText(text, { exact: true });

  await openGame(page, en.modes.numbers);
  await setChip(page, en.difficulty.label, en.difficulty.names.easy);
  await howToChip(page).click();
  await expect(step(en.numbers.pickStep)).toBeVisible();
  await expect(step(en.minigameInfo.numbers.steps[0])).toBeVisible();
  await expect(step(en.minigameInfo.numbers.steps[1])).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);

  await setChip(page, en.difficulty.label, en.difficulty.names.hard);
  await howToChip(page).click();
  await expect(step(en.numbers.hardAskStep)).toBeVisible();
  await expect(step(en.minigameInfo.numbers.steps[1])).toBeVisible();
  await expect(step(en.minigameInfo.numbers.steps[0])).toHaveCount(0);
  await expect(step(en.numbers.pickStep)).toHaveCount(0);
});

test("Ticket office: NORMAL shows what they ask for, HARD only says it until the round is over (#1248)", async ({
  page,
}) => {
  // Every random pick 0.1: the first round is a time, said as written.
  await page.addInitScript(() => {
    Math.random = () => 0.1;
  });
  const boxes = page.getByRole("main").getByRole("textbox");
  /** The first round's prompt in the bubble, once the voice has said it. */
  const firstPrompt = async (difficulty: string) => {
    await setChip(page, en.difficulty.label, difficulty);
    await page.getByRole("button", { name: en.start }).click();
    await expect(boxes).toBeEditable();
    await expect.poll(() => lastSaid(page)).not.toBe("");

    return page.getByText(await lastSaid(page), { exact: true });
  };

  await openGame(page, en.modes.numbers);
  await expect(await firstPrompt(en.difficulty.names.normal)).toBeVisible();

  await page.reload();
  const heard = await firstPrompt(en.difficulty.names.hard);

  await expect(
    page.getByRole("button", { name: en.numbers.replayAria.time }),
  ).toBeVisible();
  await expect(heard).toHaveCount(0);
  // A miss: the words show once the round is over.
  await boxes.fill("9999");
  await boxes.press("Enter");
  await expect(page.getByText(en.numbers.void)).toBeVisible();
  await expect(heard).toBeVisible();
});

test("Wordbies: PICK shows no letters, and a wrong pick costs a heart and moves to the next Wordbie", async ({
  page,
}) => {
  await page.goto("/arcade/wordbies");
  await setChip(page, en.readyChips.answerByLabel, en.readyChips.answerBy.pick);
  await page.getByRole("button", { name: en.start }).click();

  const scene = page.getByRole("list", { name: en.wordbies.sceneAria });
  const first = scene.getByRole("listitem").first();

  await fastForwardTo(page, first);
  const row = page.getByRole("group", { name: en.wordbies.picksLabel });

  await live(row);
  const promptOf = async (walker: Locator) =>
    (await walker.innerText()).split("\n")[0] ?? "";
  const prompt = await promptOf(first);

  // Past half its 10.5 s walk, where a typed run's tag fills in letters, it still shows only its word (#977).
  await page.clock.fastForward(6000);
  await expect(scene.getByText(/_/)).toHaveCount(0);

  // A wrong pick breaks a heart and clears that Wordbie, its pick struck while the row locks.
  const isRightFor = (p: string) => (text: string) =>
    answersTo(p).includes(text);

  await pick(page, row, isRightFor(prompt), false);
  await expect(hearts(page, WORDBIES.hearts - 1)).toBeVisible();
  await expect(page.getByText(en.wordbies.locked)).toBeAttached();
  await expect(page.getByRole("img", { name: `${en.score} 0` })).toBeVisible();

  // On a phone LOCKED sits over the row, so the answers keep its full width.
  if (onPhone(page)) {
    expect(await widthShare(page, row)).toBeGreaterThan(0.8);
  }

  // Once the stun is over, the next Wordbie's four are up and a right pick knocks it out.
  await page.clock.fastForward(1000);
  const next = scene.getByRole("listitem").first();

  await expect(next).not.toContainText(prompt);
  await live(row);
  await pick(page, row, isRightFor(await promptOf(next)));
  await expect(page.getByRole("img", { name: `${en.score} 1` })).toBeVisible();
});
