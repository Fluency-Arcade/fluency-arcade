import { en } from "@fluency-arcade/core/i18n/en";
import { expect, type Locator, type Page } from "@playwright/test";

import { chip, settingsChip } from "./fixtures/chips";
import { test } from "./fixtures/guest";
import { expectHydrated } from "./fixtures/hydration";
import { t } from "./fixtures/text";

/**
 * An arcade game's ready screen (#859): under START only the difficulty,
 * Wordbies' language chip (#1252) and ?, no SETTINGS; nothing moves as a
 * chip steps, and START sits in one spot in all seven games, inside
 * Dance-off's scene on the smallest phone (#1288). Played as a guest.
 */

const start = (page: Page) => page.getByRole("button", { name: en.start });

/** Where a control sits on screen, to the pixel. */
async function box(locator: Locator) {
  const b = await locator.boundingBox();

  return b && [b.x, b.y, b.width, b.height].map(Math.round);
}

/** Wordbies' graveyard, and the answer strip under it. */
const graveyard = (page: Page) =>
  page.getByRole("list", { name: en.wordbies.sceneAria }).locator("xpath=..");
const strip = (page: Page) =>
  graveyard(page).locator("xpath=following-sibling::*[1]");

/** START, the row under it, and Wordbies' graveyard and answer strip, where they sit. */
const readyBoxes = async (page: Page) => [
  await box(start(page)),
  await box(graveyard(page)),
  await box(strip(page)),
  await box(chip(page, en.difficulty.label)),
  await box(chip(page, en.readyChips.languageLabel)),
  await box(page.getByRole("button", { name: en.readyChips.howToAria })),
];

async function openReady(page: Page, url: string) {
  await page.goto(url);
  await expectHydrated(chip(page, en.difficulty.label));
}

test("nothing moves as the chips step under START", async ({ page }) => {
  await openReady(page, "/arcade/wordbies");
  const before = await readyBoxes(page);
  const difficulty = chip(page, en.difficulty.label);

  // The difficulty steps round its three values; its chip keeps its width, and the graveyard and strip stay put, EASY's four as tall as the typed row (#1252).
  for (const name of ["HARD", "EASY", "NORMAL"] as const) {
    await difficulty.click();
    await expect(difficulty).toHaveAccessibleName(new RegExp(name));
    expect(await readyBoxes(page)).toEqual(before);
  }

  // The language chip steps between the two languages; its chip keeps the wider name's width, and the answer line follows it.
  const language = chip(page, en.readyChips.languageLabel);
  const field = page.getByRole("textbox", { name: en.inputLabel });

  await expect(language).toHaveAccessibleName(/SPANISH/);
  await expect(field).toHaveAttribute(
    "placeholder",
    t("hintTypeIn", { language: "Spanish" }),
  );
  await language.click();
  await expect(language).toHaveAccessibleName(/ENGLISH/);
  await expect(field).toHaveAttribute(
    "placeholder",
    t("hintTypeIn", { language: "English" }),
  );
  expect(await readyBoxes(page)).toEqual(before);
  await language.click();
  await expect(language).toHaveAccessibleName(/SPANISH/);
  expect(await readyBoxes(page)).toEqual(before);
  await expect(settingsChip(page)).toHaveCount(0);
});

test("START sits in the same spot in all seven games", async ({ page }) => {
  await openReady(page, "/arcade/dance-off");
  const spot = await box(start(page));

  for (const url of [
    "/arcade/wordbies",
    "/arcade/avalanche-run",
    "/arcade/ticket-office",
    "/arcade/letter-soup",
    "/arcade/red-pen",
    "/arcade/road-signs",
  ]) {
    await openReady(page, url);
    expect(await box(start(page))).toEqual(spot);
  }
});

test("on the smallest phone, START's row stays inside Dance-off's scene at every difficulty (#1288)", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await openReady(page, "/arcade/dance-off");
  const difficulty = chip(page, en.difficulty.label);
  const howTo = page.getByRole("button", { name: en.readyChips.howToAria });
  const replay = page.getByRole("button", {
    name: en.listening.replayAria,
    exact: true,
  });
  // The scene is the picture just before REPLAY on the floor.
  const scene = replay.locator("xpath=preceding-sibling::*[1]");
  const sceneEnd = await scene.evaluate(
    (s) => s.getBoundingClientRect().bottom,
  );

  for (const name of ["HARD", "EASY", "NORMAL"] as const) {
    await difficulty.click();
    await expect(difficulty).toHaveAccessibleName(new RegExp(name));

    for (const control of [start(page), difficulty, howTo]) {
      const b = await control.boundingBox();

      expect(b && b.y + b.height).toBeLessThanOrEqual(sceneEnd);
      expect(b?.height).toBeGreaterThanOrEqual(44);
    }
  }

  // START keeps one spot in all seven games on this phone too.
  const spot = await box(start(page));

  for (const url of [
    "/arcade/wordbies",
    "/arcade/avalanche-run",
    "/arcade/ticket-office",
    "/arcade/letter-soup",
    "/arcade/red-pen",
    "/arcade/road-signs",
  ]) {
    await openReady(page, url);
    expect(await box(start(page))).toEqual(spot);
  }
});

test("the ready screen's keys: 1 steps the difficulty, 2 Wordbies' language", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "The number keys are for a keyboard.");
  await openReady(page, "/arcade/wordbies");
  const difficulty = chip(page, en.difficulty.label);
  const language = chip(page, en.readyChips.languageLabel);

  await page.keyboard.press("1");
  await expect(difficulty).toHaveAccessibleName(/HARD/);
  await expect(language).toHaveAccessibleName(/SPANISH/);
  await page.keyboard.press("2");
  await expect(language).toHaveAccessibleName(/ENGLISH/);
  await expect(difficulty).toHaveAccessibleName(/HARD/);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page).toHaveURL("/arcade/wordbies");

  // Ticket office (#1248) and Dance-off (#1250) have their own difficulty, which sets how they are answered, so their row has no language chip: 1 steps it, 2 does nothing.
  for (const url of ["/arcade/ticket-office", "/arcade/dance-off"]) {
    await openReady(page, url);
    await expect(difficulty).toHaveAccessibleName(/NORMAL/);
    await page.keyboard.press("1");
    await expect(difficulty).toHaveAccessibleName(/HARD/);
    await expect(settingsChip(page)).toHaveCount(0);
    await page.keyboard.press("2");
    await expect(page.getByRole("dialog")).toHaveCount(0);
  }
});

test("Dance-off's answer row follows the difficulty, and the scene never moves (#1250, #1305)", async ({
  page,
}) => {
  await openReady(page, "/arcade/dance-off");
  const difficulty = chip(page, en.difficulty.label);
  const replay = page.getByRole("button", {
    name: en.listening.replayAria,
    exact: true,
  });
  const picks = page
    .getByRole("group", { name: en.listening.meaningPicksLabel })
    .getByRole("button");
  const built = page.getByRole("status", { name: en.listening.builtLabel });
  // The scene is the picture just before REPLAY on the floor.
  const scene = replay.locator("xpath=preceding-sibling::*[1]");
  const spot = await box(replay);
  const sceneSpot = await box(scene);

  // NORMAL builds; stepping round HARD, EASY and back to NORMAL.
  await expect(built).toBeVisible();

  for (const [name, picked] of [
    ["HARD", false],
    ["EASY", true],
    ["NORMAL", false],
  ] as const) {
    await difficulty.click();
    await expect(difficulty).toHaveAccessibleName(new RegExp(name));
    await expect(picks).toHaveCount(picked ? 4 : 0);
    await expect(built).toHaveCount(picked ? 0 : 1);
    expect(await box(scene)).toEqual(sceneSpot);

    // EASY's four take the box's place; on a phone REPLAY's row moves up to
    // centre them in the strip (#1305), so only the builds keep it still.
    if (!picked) {
      expect(await box(replay)).toEqual(spot);
    }
  }
});

test("Wordbies' HOW TO PLAY follows the difficulty: EASY picks from four, NORMAL's tag fills in, HARD's never does (#1252)", async ({
  page,
}) => {
  await openReady(page, "/arcade/wordbies");
  const difficulty = chip(page, en.difficulty.label);
  const dialog = page.getByRole("dialog");
  const steps = async () => {
    await page.getByRole("button", { name: en.readyChips.howToAria }).click();
    await expect(dialog.getByRole("listitem").first()).toBeVisible();
    const texts = await dialog.getByRole("listitem").allInnerTexts();

    await dialog.getByRole("button", { name: en.title.close }).click();
    await expect(dialog).toHaveCount(0);

    return texts.join("\n");
  };

  // NORMAL, the first visit's: typed, and the tag fills in.
  let shown = await steps();

  expect(shown).toContain(en.wordbies.howTo.steps[1]);
  expect(shown).toContain(en.wordbies.howTo.steps[2]);

  // NORMAL's typed answer and ENTER lie wholly inside their box (Spanish "el agua", #1307).
  await page.getByRole("button", { name: en.readyChips.howToAria }).click();
  const typed = dialog.getByRole("listitem").nth(1).locator("[lang]");

  await expect(typed).toBeVisible();
  const [answer, enter, around] = await Promise.all([
    typed.boundingBox(),
    typed.locator("xpath=following-sibling::*[1]").boundingBox(),
    typed.locator("xpath=..").boundingBox(),
  ]);

  expect(answer && enter && around).toBeTruthy();

  if (answer && enter && around) {
    for (const part of [answer, enter]) {
      expect(part.x).toBeGreaterThanOrEqual(around.x);
      expect(part.x + part.width).toBeLessThanOrEqual(around.x + around.width);
      expect(part.y).toBeGreaterThanOrEqual(around.y);
      expect(part.y + part.height).toBeLessThanOrEqual(
        around.y + around.height,
      );
    }
  }

  await dialog.getByRole("button", { name: en.title.close }).click();
  await expect(dialog).toHaveCount(0);

  await difficulty.click();
  await expect(difficulty).toHaveAccessibleName(/HARD/);
  shown = await steps();
  expect(shown).toContain(en.wordbies.howTo.steps[1]);
  expect(shown).not.toContain(en.wordbies.howTo.steps[2]);

  await difficulty.click();
  await expect(difficulty).toHaveAccessibleName(/EASY/);
  shown = await steps();
  expect(shown).toContain(en.wordbies.howTo.pickStep);
  expect(shown).not.toContain(en.wordbies.howTo.steps[1]);
  expect(shown).not.toContain(en.enterKey);

  // The marked answer lies wholly inside its box (a guest plays Spanish, whose answers are long).
  await page.getByRole("button", { name: en.readyChips.howToAria }).click();
  const picked = dialog.getByRole("listitem").nth(1).locator("[lang]");

  await expect(picked).toBeVisible();
  const [inner, outer] = await Promise.all([
    picked.boundingBox(),
    picked.locator("xpath=..").boundingBox(),
  ]);

  expect(inner && outer).toBeTruthy();

  if (inner && outer) {
    expect(inner.x).toBeGreaterThanOrEqual(outer.x);
    expect(inner.x + inner.width).toBeLessThanOrEqual(outer.x + outer.width);
  }
});
