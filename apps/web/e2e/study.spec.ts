import { PRACTICE_MIN_MISSED } from "@fluency-arcade/core/config/game";
import { en } from "@fluency-arcade/core/i18n/en";
import gaps from "@fluency-arcade/core/packs/es-en/gaps.json";
import { expect, type Page } from "@playwright/test";

import { fastForwardTo, prompt } from "./fixtures/duel";
import { right, seedHistory, WORDS, wrong } from "./fixtures/history";
import { expectHydrated } from "./fixtures/hydration";
import { test } from "./fixtures/signedIn";
import { t } from "./fixtures/text";
import { duePractise, openWordbook } from "./fixtures/wordbook";

/**
 * Study mode's flashcards (#764): a DUE session flips each card and rates
 * it, an AGAIN card comes back in the session, and the session's ratings
 * go to word history, so the DUE deck empties. A deck studied as a drill
 * (#786) plays that game's practice duel on its words; as Gap Guard or
 * Sentence building (#882), on its words with a sentence. TROUBLE WORDS and
 * LEARNING (#778) deal the Wordbook's trouble words and LEARNING items, JUST
 * MET and SOLID (#1040) its NEW and SOLID items. The guest's sign-in
 * ask is in `account-only.spec.ts`.
 */

const deck = (page: Page, name: string) =>
  page.getByRole("region", { name, exact: true });

/** Flip the card shown with Space, check its answer, and rate it by its number key. */
async function flipAndRate(page: Page, target: string, key: string) {
  await page.keyboard.press("Space");
  await expect(page.getByText(en.study.answer)).toBeVisible();
  await expect(page.getByRole("main")).toContainText(target);
  await expect(
    page.getByRole("group", { name: en.study.rateGroup }).getByRole("button"),
  ).toHaveCount(4);
  await page.keyboard.press(key);
}

test("a DUE session rates each card, brings AGAIN back, and empties the deck", async ({
  page,
  signedIn,
}) => {
  const [first, second] = [WORDS[3], WORDS[4]];

  // Missed in Word Strike with the meaning shown: due English → target.
  await seedHistory(signedIn.id, [
    { daysAgo: 1, rounds: [wrong(first), wrong(second)] },
  ]);
  await page.goto("/study");

  const direction = page.getByRole("switch", {
    name: en.directionSwitch,
  });

  await expectHydrated(direction);
  await direction.click();
  await expect(direction).toHaveAttribute("aria-checked", "false");

  const due = deck(page, en.study.sets.due);

  await expect(due).toContainText(t("study.dueNow", { n: 2 }));
  await due
    .getByRole("button", { name: t("study.studyCount", { n: 2 }) })
    .click();

  // The most recently missed comes first; its meaning is on the front.
  await expect(
    page.getByRole("heading", {
      name: t("study.sessionTitle", { set: en.study.sets.due }),
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", {
      name: t("study.flipAria", { prompt: second.base[0] }),
    }),
  ).toBeVisible();
  // The card count is heard by its label, not as "1 / 2".
  await expect(
    page.getByRole("img", { name: t("study.countAria", { n: 1, total: 2 }) }),
  ).toBeVisible();
  await flipAndRate(page, second.target, "1");
  await flipAndRate(page, first.target, "3");
  // Fewer than 3 others were left, so the AGAIN card comes back last.
  await flipAndRate(page, second.target, "4");

  const end = page.getByRole("region", {
    name: t("study.end.title", { set: en.study.sets.due }),
  });

  await expect(end).toContainText(t("study.end.studied", { n: 2 }));
  // Each card counts once, by its first rating.
  await expect(
    end.getByRole("img", {
      name: t("study.end.barAria", { again: 1, hard: 0, good: 1, easy: 0 }),
    }),
  ).toBeVisible();
  await end.getByRole("button", { name: en.study.end.back }).click();

  await expect(due).toContainText(en.study.dueNone);
  await expect(
    deck(page, en.study.sets.new).getByRole("button", {
      name: t("study.studyCount", { n: 10 }),
    }),
  ).toBeVisible();
});

/** Missed in Word Strike with the meaning shown, so due English → target; study mode is switched to that way. */
async function dueShelf(page: Page) {
  await page.goto("/study");

  const direction = page.getByRole("switch", { name: en.directionSwitch });

  await expectHydrated(direction);
  await direction.click();
  await expect(direction).toHaveAttribute("aria-checked", "false");

  return deck(page, en.study.sets.due);
}

const chooser = (page: Page) =>
  page.getByRole("radiogroup", { name: en.study.chooseExercise });

test("a DUE deck studied as Word Strike plays its practice duel, and BACK comes back to study mode", async ({
  page,
  signedIn,
}) => {
  const missed = WORDS.slice(0, PRACTICE_MIN_MISSED);

  await seedHistory(signedIn.id, [
    { daysAgo: 1, rounds: missed.map((w) => wrong(w)) },
  ]);
  const due = await dueShelf(page);

  await due.getByRole("button", { name: en.study.chooseExercise }).click();
  await chooser(page).getByRole("radio", { name: "WORD STRIKE" }).click();
  // Picking only sets the exercise: the list closes, and STUDY plays it.
  await expect(chooser(page)).toBeHidden();

  const study = due.getByRole("button", {
    name: t("study.studyAria", {
      study: t("study.studyCount", { n: missed.length }),
      exercise: "WORD STRIKE",
    }),
  });

  await study.click();
  await expect(page).toHaveURL("/arcade/word-strike");
  await page.getByRole("button", { name: en.start }).click();
  await expect(page.getByText(en.practice.tag)).toBeVisible();
  // Asked English → target, as the deck was studied.
  await fastForwardTo(page, prompt(page));
  expect(missed.flatMap((w) => w.base)).toContain(
    await prompt(page).innerText(),
  );

  await page
    .getByRole("button", { name: en.nav.backAria, exact: true })
    .click();
  await expect(page).toHaveURL("/study");
  await expect(study).toBeVisible();
});

test("TROUBLE WORDS and LEARNING are off with none, then count the Wordbook's trouble words and LEARNING items, and TROUBLE WORDS deals its own as flashcards", async ({
  page,
  signedIn,
}) => {
  const trouble = deck(page, en.study.sets.trouble);
  const learning = deck(page, en.study.sets.learning);

  await dueShelf(page);
  await expect(trouble).toContainText(en.study.troubleNone);
  await expect(
    trouble.getByRole("button", { name: en.study.troubleNoneAria }),
  ).toBeDisabled();
  await expect(learning).toContainText(en.study.learningNone);
  await expect(
    learning.getByRole("button", { name: en.study.learningNoneAria }),
  ).toBeDisabled();

  const missed = WORDS[0];
  const learnt = WORDS.slice(1, 1 + PRACTICE_MIN_MISSED);

  await seedTroubleAndLearning(signedIn.id, missed, learnt);
  await page.reload();
  await expect(trouble).toContainText(t("study.troubleCount", { n: 1 }));
  await expect(learning).toContainText(
    t("study.learningCount", { n: learnt.length }),
  );

  await trouble
    .getByRole("button", { name: t("study.studyCount", { n: 1 }) })
    .click();
  await expect(
    page.getByRole("heading", {
      name: t("study.sessionTitle", { set: en.study.sets.trouble }),
    }),
  ).toBeVisible();
  await flipAndRate(page, missed.target, "3");
  await expect(
    page.getByRole("region", {
      name: t("study.end.title", { set: en.study.sets.trouble }),
    }),
  ).toContainText(t("study.end.studied", { n: 1 }));
});

/** `missed` missed four days running: a trouble word; `learnt` right on three days: LEARNING. */
async function seedTroubleAndLearning(
  userId: string,
  missed: (typeof WORDS)[number],
  learnt: typeof WORDS,
) {
  await seedHistory(userId, [
    ...[4, 3, 2, 1].map((daysAgo) => ({ daysAgo, rounds: [wrong(missed)] })),
    ...[3, 2, 1].map((daysAgo) => ({
      daysAgo,
      rounds: learnt.map((w) => right(w)),
    })),
  ]);
}

test("a LEARNING deck studied as Word Strike plays its practice duel on its LEARNING items", async ({
  page,
  signedIn,
}) => {
  const learnt = WORDS.slice(1, 1 + PRACTICE_MIN_MISSED);

  await seedTroubleAndLearning(signedIn.id, WORDS[0], learnt);
  await dueShelf(page);

  const learning = deck(page, en.study.sets.learning);

  await learning.getByRole("button", { name: en.study.chooseExercise }).click();
  await chooser(page).getByRole("radio", { name: "WORD STRIKE" }).click();
  await learning
    .getByRole("button", {
      name: t("study.studyAria", {
        study: t("study.studyCount", { n: learnt.length }),
        exercise: "WORD STRIKE",
      }),
    })
    .click();
  await expect(page).toHaveURL("/arcade/word-strike");
  await page.getByRole("button", { name: en.start }).click();
  await expect(page.getByText(en.practice.tag)).toBeVisible();
  await fastForwardTo(page, prompt(page));
  expect(learnt.flatMap((w) => w.base)).toContain(
    await prompt(page).innerText(),
  );
});

/** `met` right once yesterday: NEW, so JUST MET; `solid` right on spaced days over two months: SOLID. */
async function seedJustMetAndSolid(
  userId: string,
  met: typeof WORDS,
  solid: typeof WORDS,
) {
  await seedHistory(userId, [
    { daysAgo: 1, rounds: met.map((w) => right(w)) },
    ...[60, 50, 30, 2].map((daysAgo) => ({
      daysAgo,
      rounds: solid.map((w) => right(w)),
    })),
  ]);
}

test("JUST MET and SOLID are off with none, then count the Wordbook's NEW and SOLID items, and JUST MET deals its own as flashcards", async ({
  page,
  signedIn,
}) => {
  const justMet = deck(page, en.study.sets.justMet);
  const solid = deck(page, en.study.sets.solid);

  await dueShelf(page);
  await expect(justMet).toContainText(en.study.justMetNone);
  await expect(
    justMet.getByRole("button", { name: en.study.justMetNoneAria }),
  ).toBeDisabled();
  await expect(solid).toContainText(en.study.solidNone);
  await expect(
    solid.getByRole("button", { name: en.study.solidNoneAria }),
  ).toBeDisabled();

  const met = WORDS.slice(0, 1);
  const known = WORDS.slice(1, 1 + PRACTICE_MIN_MISSED);

  await seedJustMetAndSolid(signedIn.id, met, known);
  await page.reload();
  await expect(justMet).toContainText(t("study.justMetCount", { n: 1 }));
  await expect(solid).toContainText(t("study.solidCount", { n: known.length }));

  await justMet
    .getByRole("button", { name: t("study.studyCount", { n: 1 }) })
    .click();
  await expect(
    page.getByRole("heading", {
      name: t("study.sessionTitle", { set: en.study.sets.justMet }),
    }),
  ).toBeVisible();
  await flipAndRate(page, met[0].target, "3");
  await expect(
    page.getByRole("region", {
      name: t("study.end.title", { set: en.study.sets.justMet }),
    }),
  ).toContainText(t("study.end.studied", { n: 1 }));
});

test("a SOLID deck studied as Word Strike plays its practice duel on its SOLID items", async ({
  page,
  signedIn,
}) => {
  const known = WORDS.slice(1, 1 + PRACTICE_MIN_MISSED);

  await seedJustMetAndSolid(signedIn.id, WORDS.slice(0, 1), known);
  await dueShelf(page);

  const solid = deck(page, en.study.sets.solid);

  await solid.getByRole("button", { name: en.study.chooseExercise }).click();
  await chooser(page).getByRole("radio", { name: "WORD STRIKE" }).click();
  await solid
    .getByRole("button", {
      name: t("study.studyAria", {
        study: t("study.studyCount", { n: known.length }),
        exercise: "WORD STRIKE",
      }),
    })
    .click();
  await expect(page).toHaveURL("/arcade/word-strike");
  await page.getByRole("button", { name: en.start }).click();
  await expect(page.getByText(en.practice.tag)).toBeVisible();
  await fastForwardTo(page, prompt(page));
  expect(known.flatMap((w) => w.base)).toContain(
    await prompt(page).innerText(),
  );
});

test("a drill a deck has too few words for is disabled with the reason", async ({
  page,
  signedIn,
}) => {
  const missed = WORDS.slice(0, PRACTICE_MIN_MISSED - 1);

  await seedHistory(signedIn.id, [
    { daysAgo: 1, rounds: missed.map((w) => wrong(w)) },
  ]);
  const due = await dueShelf(page);

  await due.getByRole("button", { name: en.study.chooseExercise }).click();
  await expect(
    chooser(page).getByRole("radio", {
      name: t("study.exerciseOffAria", {
        exercise: "MATCHING PAIRS",
        n: missed.length,
        need: PRACTICE_MIN_MISSED,
      }),
    }),
  ).toBeDisabled();
  await expect(
    chooser(page).getByRole("radio", { name: "FLASHCARDS" }),
  ).toBeChecked();
});

test("the Wordbook's PRACTISE N DUE opens study mode with DUE's exercise list", async ({
  page,
  signedIn,
}) => {
  const missed = WORDS.slice(0, PRACTICE_MIN_MISSED);

  await seedHistory(signedIn.id, [
    { daysAgo: 1, rounds: missed.map((w) => wrong(w)) },
  ]);
  await openWordbook(page);
  await duePractise(page, missed.length).click();

  // In the way PRACTISE counted (English → target), not study mode's first one.
  await expect(
    page.getByRole("switch", { name: en.directionSwitch }),
  ).toHaveAttribute("aria-checked", "false");
  await expect(
    chooser(page).getByRole("radio", { name: "FLASHCARDS" }),
  ).toBeFocused();
  await chooser(page).getByRole("radio", { name: "MULTIPLE CHOICE" }).click();
  await deck(page, en.study.sets.due)
    .getByRole("button", { name: /MULTIPLE CHOICE$/ })
    .click();
  await expect(page).toHaveURL("/arcade/multiple-choice");
});

/** PACK's gap sentences still asked, and its words with and without one. */
const asked = gaps.filter((g) => !("retired" in g && g.retired));
const withGap = WORDS.filter((w) => asked.some((g) => g.tests === w.id));
const withoutGap = WORDS.filter((w) => !withGap.includes(w));

test("a DUE deck studied as Gap Guard deals only its words with a gap sentence, and BACK comes back to study mode", async ({
  page,
  signedIn,
}) => {
  const sentenced = withGap.slice(0, PRACTICE_MIN_MISSED);
  const missed = [...sentenced, ...withoutGap.slice(0, 3)];

  await seedHistory(signedIn.id, [
    { daysAgo: 1, rounds: missed.map((w) => wrong(w)) },
  ]);
  const due = await dueShelf(page);

  await due.getByRole("button", { name: en.study.chooseExercise }).click();
  await expect(chooser(page).getByRole("radio")).toHaveCount(6);
  await chooser(page).getByRole("radio", { name: "GAP GUARD" }).click();
  await expect(chooser(page)).toBeHidden();

  // STUDY counts the deck's words with a sentence, not all its due words.
  const study = due.getByRole("button", {
    name: t("study.studyAria", {
      study: t("study.studyCount", { n: sentenced.length }),
      exercise: "GAP GUARD",
    }),
  });

  await study.click();
  await expect(page).toHaveURL("/arcade/gap-guard");
  await page.getByRole("button", { name: en.start }).click();
  await expect(page.getByText(en.practice.tag)).toBeVisible();

  // The round shows one of the dealt words' gap sentences, by its translation.
  const dealt = asked.filter((g) => sentenced.some((w) => w.id === g.tests));
  const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  await fastForwardTo(
    page,
    page
      .getByRole("main")
      .getByText(
        new RegExp(`^(${dealt.map((g) => escape(g.translation)).join("|")})$`),
      )
      .first(),
  );

  await page
    .getByRole("button", { name: en.nav.backAria, exact: true })
    .click();
  await expect(page).toHaveURL("/study");
  await expect(study).toBeVisible();
});

test("a sentence drill a deck has too few words with a sentence for is disabled, and STUDY plays Flashcards", async ({
  page,
  signedIn,
}) => {
  const sentenced = withGap.slice(0, PRACTICE_MIN_MISSED - 1);
  const missed = [...sentenced, ...withoutGap.slice(0, 4)];

  await seedHistory(signedIn.id, [
    { daysAgo: 1, rounds: missed.map((w) => wrong(w)) },
  ]);
  const due = await dueShelf(page);

  await due.getByRole("button", { name: en.study.chooseExercise }).click();
  await expect(
    chooser(page).getByRole("radio", {
      name: t("study.exerciseOffSentencesAria", {
        exercise: "GAP GUARD",
        n: sentenced.length,
        need: PRACTICE_MIN_MISSED,
      }),
    }),
  ).toBeDisabled();
  await expect(
    chooser(page).getByRole("radio", { name: "WORD STRIKE" }),
  ).toBeEnabled();
  await page.keyboard.press("Escape");
  await expect(
    due.getByRole("button", {
      name: t("study.studyAria", {
        study: t("study.studyCount", { n: missed.length }),
        exercise: "FLASHCARDS",
      }),
    }),
  ).toBeVisible();
});

test("the shelf's Anki export downloads every Wordbook item as an .apkg", async ({
  page,
  signedIn,
}) => {
  await seedHistory(signedIn.id, [
    { daysAgo: 1, rounds: [wrong(WORDS[0]), wrong(WORDS[1])] },
  ]);
  await page.goto("/study");

  const exportButton = page.getByRole("button", {
    name: en.study.ankiExport,
    exact: true,
  });

  await expectHydrated(exportButton);
  await expect(exportButton).not.toHaveAttribute("aria-disabled", "true");

  const download = page.waitForEvent("download");

  await exportButton.click();
  expect((await download).suggestedFilename()).toMatch(
    /-wordbook-\d{4}-\d{2}-\d{2}\.apkg$/,
  );
});

test("an account with no Wordbook items finds the Anki export disabled with the reason", async ({
  page,
}) => {
  await page.goto("/study");

  await expect(
    page.getByRole("button", { name: en.study.ankiExportNone }),
  ).toHaveAttribute("aria-disabled", "true");
});
