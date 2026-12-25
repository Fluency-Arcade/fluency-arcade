import {
  PRACTICE_MIN_MISSED,
  SETTING_KEYS,
} from "@fluency-arcade/core/config/game";
import { gameSettingKey } from "@fluency-arcade/core/features/arcade/arcadeGames";
import {
  offeredTopics,
  topicWords,
} from "@fluency-arcade/core/game/minigames/shared/topicWords";
import { en } from "@fluency-arcade/core/i18n/en";
import { loadPack } from "@fluency-arcade/core/packs/index";
import { expect, type Page } from "@playwright/test";

import { chip, chipName } from "./fixtures/chips";
import { PACK } from "./fixtures/guest";
import { right, seedHistory, WORDS, wrong } from "./fixtures/history";
import { expectHydrated } from "./fixtures/hydration";
import { test } from "./fixtures/signedIn";
import {
  openStudy,
  option,
  startStudy,
  stepOnce,
  studyHydrated,
  TO_TARGET,
} from "./fixtures/study";
import { t } from "./fixtures/text";
import {
  duePractise,
  group,
  openWordbook,
  wordbookReady,
  wordRow,
} from "./fixtures/wordbook";

/**
 * FOCUS TODAY and PROGRESS over the Wordbook's list (#599, #661): a new
 * account's first week, the trouble words, the weakest topic and its STUDY
 * into study mode on that topic (#1245), TRIPS YOU UP and its PLAY with the settings it
 * saves (#592), MIXED UP and RIGHT BUT SLOW and their STUDY decks (#1212), ONE
 * LETTER OFF and its typed drill (#1296), DUE TODAY
 * following the search,
 * PROGRESS's counts jumping to their groups over its weekly charts, and
 * the charts' oldest bar named by its own week.
 */

/** Wordbies' remembered difficulty. */
const DIFFICULTY_KEY = gameSettingKey(SETTING_KEYS.difficulty, "wordbies");

const focus = (page: Page) =>
  page.getByRole("region", { name: en.wordbook.focus.title });
const progress = (page: Page) =>
  page.getByRole("region", { name: en.wordbook.progress.title });

test("a new account sees its first week and nothing to practise yet", async ({
  page,
}) => {
  await page.goto("/wordbook");

  await expect(progress(page)).toContainText(en.wordbook.progress.firstWeek);
  await expect(
    progress(page).getByText(en.wordbook.progress.firstWeekBody),
  ).toBeVisible();
  await expect(focus(page).getByText(en.wordbook.focus.nothing)).toBeVisible();

  for (const name of [
    en.wordbook.focus.weakTopicTitle,
    en.wordbook.focus.tripsTitle,
    en.wordbook.focus.mixedTitle,
    en.wordbook.focus.slowTitle,
    en.wordbook.focus.slipsTitle,
  ]) {
    await expect(focus(page).getByRole("group", { name })).toHaveCount(0);
  }

  await expect(
    focus(page).getByRole("link", { name: en.wordbook.play }),
  ).toHaveAttribute("href", "/arcade");
});

test("trouble words list the items the account keeps missing, over all time", async ({
  page,
  signedIn,
}) => {
  const [trouble, fine] = [WORDS[5], WORDS[6]];

  await seedHistory(signedIn.id, [
    { daysAgo: 20, rounds: [right(trouble), right(fine)] },
    ...[3, 2, 1].map((daysAgo) => ({
      daysAgo,
      rounds: [wrong(trouble), right(fine)],
    })),
  ]);
  await openWordbook(page);

  const rows = focus(page)
    .getByRole("group", { name: en.wordbook.focus.troubleTitle })
    .getByRole("listitem");

  await expect(rows).toHaveCount(1);
  await expect(rows).toContainText(trouble.target);
  await expect(rows).toContainText(
    t("wordbook.focus.troubleRight", { right: 1, total: 4 }),
  );
  await expect(rows).toContainText(t("wordbook.focus.troubleMissed", { n: 3 }));
});

test("WEAKEST TOPIC is the played topic with the lowest SOLID share, and STUDY opens study mode on it", async ({
  page,
  signedIn,
}) => {
  const pack = await loadPack(PACK);
  // Two offered topics, each with a word tagged with it alone.
  const [weak, strong] = offeredTopics(pack, "words").flatMap((topic) => {
    const word = WORDS.find(
      (w) => "topics" in w && w.topics?.length === 1 && w.topics[0] === topic,
    );

    return word ? [{ topic, word }] : [];
  });

  // A word in no topic, missed too: due, but not in the weakest topic's deck.
  const untagged = WORDS.find((w) => !("topics" in w && w.topics?.length));

  // Neither word is SOLID yet: the lower right share is the weaker.
  await seedHistory(signedIn.id, [
    {
      daysAgo: 1,
      rounds: [
        wrong(weak.word),
        right(strong.word),
        ...(untagged ? [wrong(untagged)] : []),
      ],
    },
  ]);
  await openWordbook(page);

  const part = focus(page).getByRole("group", {
    name: en.wordbook.focus.weakTopicTitle,
  });
  const name = en.topics.names[weak.topic];

  await expect(part).toContainText(name);
  await expect(part).toContainText(
    t("wordbook.focus.weakTopicSolid", {
      solid: 0,
      total: topicWords(pack, weak.topic).length,
    }),
  );

  const study = part.getByRole("link", {
    name: t("wordbook.focus.weakTopicStudyAria", { name: name.toLowerCase() }),
  });

  await expectHydrated(study);
  await study.click();
  // The topic is saved as TOPIC, and the param leaves the address.
  await expect(page).toHaveURL(/\/study\/session$/);
  await expect(
    option(page, en.study.board.topic).getByRole("combobox"),
  ).toHaveValue(weak.topic);
  // DUE, narrowed to the topic: its missed word, not the untagged one.
  await expect(option(page, en.study.board.deck)).toContainText(
    en.study.sets.due,
  );
  await expect(startStudy(page, 1)).toBeVisible();
});

test("TRIPS YOU UP names the weak way with both shares, and PLAY opens Wordbies in that direction", async ({
  page,
  signedIn,
}) => {
  const pack = await loadPack(PACK);
  const words = WORDS.slice(0, 20);
  const toBase = (w: (typeof WORDS)[number], i: number) => ({
    ...(i % 2 ? wrong(w) : right(w)),
    promptKind: "toBase" as const,
  });

  // Half right from the target language, all right into it.
  await seedHistory(signedIn.id, [
    { daysAgo: 1, answerBy: "type", rounds: words.map(right) },
    {
      daysAgo: 1,
      direction: "toBase",
      answerBy: "type",
      rounds: words.map(toBase),
    },
  ]);
  await openWordbook(page);

  const part = focus(page).getByRole("group", {
    name: en.wordbook.focus.tripsTitle,
  });
  const { base, target } = pack.meta;
  const name = t("practice.directionWay", {
    from: target.name,
    to: base.name,
  });

  await expect(part).toContainText(name.toUpperCase());
  await expect(part).toContainText(
    t("wordbook.focus.tripsRight", { right: 50, rest: 100 }),
  );

  const play = part.getByRole("link", {
    name: t("wordbook.focus.tripsPlayAria.wordbies", {
      name: name.toLowerCase(),
    }),
  });

  await expectHydrated(play);
  await play.click();
  await expect(page).toHaveURL(/\/arcade\/wordbies$/);
  await expect(chip(page, en.readyChips.languageLabel)).toHaveAccessibleName(
    chipName(en.readyChips.languageLabel, base.name.toUpperCase()),
  );
});

test("TRIPS YOU UP names TYPING when typed trails picked on the same words, and PLAY puts Wordbies on NORMAL, which types", async ({
  page,
  signedIn,
}) => {
  const words = WORDS.slice(0, 10);

  // Half right typed, all right picked from four.
  await seedHistory(signedIn.id, [
    {
      daysAgo: 1,
      answerBy: "type",
      rounds: words.map((w, i) => (i % 2 ? wrong(w) : right(w))),
    },
    { daysAgo: 1, minigameId: "multiple-choice", rounds: words.map(right) },
  ]);
  await openWordbook(page);
  await page.evaluate(
    ([key]) => localStorage.setItem(key, "easy"),
    [DIFFICULTY_KEY],
  );

  const part = focus(page).getByRole("group", {
    name: en.wordbook.focus.tripsTitle,
  });
  const name = en.wordbook.focus.ways.typing;

  await expect(part).toContainText(name.toUpperCase());
  await expect(part).toContainText(
    t("wordbook.focus.tripsTyping", { right: 50, rest: 100 }),
  );

  const play = part.getByRole("link", {
    name: t("wordbook.focus.tripsPlayAria.wordbies", {
      name: name.toLowerCase(),
    }),
  });

  await expectHydrated(play);
  await play.click();
  await expect(page).toHaveURL(/\/arcade\/wordbies$/);
  await expect(chip(page, en.difficulty.label)).toHaveAccessibleName(
    chipName(en.difficulty.label, en.difficulty.names.normal),
  );
});

test("Wordbies ignores an unknown ?difficulty= and drops it from the address", async ({
  page,
}) => {
  await page.goto("/arcade/wordbies");
  await page.evaluate(
    ([key]) => localStorage.setItem(key, "easy"),
    [DIFFICULTY_KEY],
  );
  await page.goto("/arcade/wordbies?difficulty=bogus");
  await expect(page).toHaveURL(/\/arcade\/wordbies$/);
  await expect(chip(page, en.difficulty.label)).toHaveAccessibleName(
    chipName(en.difficulty.label, en.difficulty.names.easy),
  );
});

test("MIXED UP shows the pair mixed up most, and STUDY opens study mode on every mixed-up word", async ({
  page,
  signedIn,
}) => {
  const [a, b] = WORDS;

  // Three times a's answer was b's word, once the other way round.
  await seedHistory(signedIn.id, [
    {
      daysAgo: 1,
      rounds: [
        wrong(a, b.target),
        wrong(a, b.target),
        wrong(a, b.target),
        wrong(b, a.target),
      ],
    },
  ]);
  await openWordbook(page);

  const part = focus(page).getByRole("group", {
    name: en.wordbook.focus.mixedTitle,
  });

  await expect(part).toContainText(a.target);
  await expect(part).toContainText(b.target);
  await expect(part).toContainText(a.base[0]);
  await expect(part).toContainText(t("wordbook.focus.mixedTimes", { n: 4 }));
  await expect(
    focus(page).getByRole("group", { name: en.wordbook.focus.slowTitle }),
  ).toHaveCount(0);

  const study = part.getByRole("link", {
    name: t("wordbook.focus.mixedStudyAria", { a: a.target, b: b.target }),
  });

  await expectHydrated(study);
  await study.click();
  await expect(page).toHaveURL(/\/study\/session\?deck=mixed$/);
  await expectHydrated(startStudy(page, 2));
  await expect(option(page, en.study.board.deck)).toContainText(
    en.study.sets.mixed,
  );
  await startStudy(page, 2).click();
  await expect(
    page.getByRole("heading", {
      name: t("study.sessionTitle", { set: en.study.sets.mixed }),
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("img", { name: t("study.countAria", { n: 1, total: 2 }) }),
  ).toBeVisible();
});

test("RIGHT BUT SLOW counts the words known but slow, and STUDY opens study mode on them", async ({
  page,
  signedIn,
}) => {
  const [, , quick, slow, slowest] = WORDS;
  const timed = (w: (typeof WORDS)[number], answerMs: number) =>
    Array.from({ length: 3 }, () => ({ ...right(w), answerMs }));

  await seedHistory(signedIn.id, [
    {
      daysAgo: 1,
      rounds: [
        ...timed(quick, 2_500),
        ...timed(slow, 4_000),
        ...timed(slowest, 5_000),
      ],
    },
  ]);
  await openWordbook(page);

  const part = focus(page).getByRole("group", {
    name: en.wordbook.focus.slowTitle,
  });

  await expect(part).toContainText(t("wordbook.focus.slowCount", { n: 2 }));
  await expect(part).toContainText(slowest.target);
  await expect(part).toContainText(t("wordbook.seconds", { n: "5.0" }));
  await expect(
    focus(page).getByRole("group", { name: en.wordbook.focus.mixedTitle }),
  ).toHaveCount(0);

  const study = part.getByRole("link", {
    name: t("wordbook.focus.slowStudyAria", { n: 2 }),
  });

  await expectHydrated(study);
  await study.click();
  await expect(page).toHaveURL(/\/study\/session\?deck=slow$/);
  await expectHydrated(startStudy(page, 2));
  await expect(option(page, en.study.board.deck)).toContainText(
    en.study.sets.slow,
  );
  await startStudy(page, 2).click();
  await expect(
    page.getByRole("heading", {
      name: t("study.sessionTitle", { set: en.study.sets.slow }),
    }),
  ).toBeVisible();
});

/** Word Strike, typed: `word` with a letter too many at its end, one letter off. */
const slip = (word: (typeof WORDS)[number]) => wrong(word, `${word.target}q`);

test("ONE LETTER OFF shows the worst slip word, and STUDY opens a typed drill on the slip words at every visit", async ({
  page,
  signedIn,
}) => {
  const words = WORDS.slice(10, 15);
  const [worst] = words;
  const typed = `${worst.target}q`;

  // The first word typed a letter over three times, the others once.
  await seedHistory(signedIn.id, [
    {
      daysAgo: 1,
      answerBy: "type",
      rounds: [slip(worst), slip(worst), ...words.map(slip)],
    },
  ]);
  await openWordbook(page);

  const part = focus(page).getByRole("group", {
    name: en.wordbook.focus.slipsTitle,
  });

  await expect(
    part.getByRole("img", {
      name: t("wordbook.focus.slipsRow", { word: worst.target, typed }),
    }),
  ).toBeVisible();
  // The gold block is on the letter before the one added.
  await expect(part.locator("mark")).toHaveText(worst.target.slice(-1));
  await expect(part).toContainText(worst.base[0]);
  await expect(part).toContainText(t("wordbook.focus.slipsWords", { n: 5 }));
  await expect(part).toContainText(t("wordbook.focus.slipsCount", { n: 7 }));
  // A letter too many is no other word: MIXED UP stays out.
  await expect(
    focus(page).getByRole("group", { name: en.wordbook.focus.mixedTitle }),
  ).toHaveCount(0);

  const study = part.getByRole("link", {
    name: t("wordbook.focus.slipsStudyAria", { n: 5, word: worst.target }),
  });
  const type = option(page, en.study.board.type);
  const wordStrike = en.modes["word-strike"].toUpperCase();

  await expectHydrated(study);
  await study.click();
  await expect(page).toHaveURL(/\/study\/session\?deck=slips$/);
  await studyHydrated(page);
  await expect(option(page, en.study.board.deck)).toContainText(
    `${en.study.sets.slips}5`,
  );
  await expect(option(page, en.study.board.deck)).toContainText(
    en.study.board.lines.slips,
  );
  // A typed drill, though this browser remembers FLASHCARDS, target → base.
  await expect(type).toContainText(wordStrike);
  await expect(option(page, en.study.board.direction)).toContainText(TO_TARGET);

  // TYPE stepped is the player's, and only TYPE moves.
  await stepOnce(page, en.study.board.type);
  await expect(type).not.toContainText(wordStrike);
  await expect(option(page, en.study.board.direction)).toContainText(TO_TARGET);

  // The next STUDY from the Wordbook opens the typed drill again.
  await page.goBack();
  await expectHydrated(study);
  await study.click();
  await studyHydrated(page);
  await expect(type).toContainText(wordStrike);
  await expect(option(page, en.study.board.direction)).toContainText(TO_TARGET);
});

test("with study mode opened before, ONE LETTER OFF's STUDY and PRACTISE N DUE each open their own board", async ({
  page,
  signedIn,
}) => {
  const words = WORDS.slice(10, 15);
  const deck = option(page, en.study.board.deck);
  const type = option(page, en.study.board.type);
  const flashcards = en.study.flashcards.toUpperCase();
  /** The study screen's WORDBOOK, to the Wordbook once it takes a tap. */
  const toWordbook = async () => {
    const link = page.getByRole("link", { name: en.study.wordbook });

    await expectHydrated(link);
    await link.click();
    await expect(page).toHaveURL("/wordbook");
    await wordbookReady(page);
  };

  await seedHistory(signedIn.id, [
    { daysAgo: 1, answerBy: "type", rounds: words.map(slip) },
  ]);
  // Study mode first: its page's state is kept from here on.
  await openStudy(page);
  await expect(deck).toContainText(en.study.sets.due);
  await expect(type).toContainText(flashcards);
  await toWordbook();

  const study = focus(page)
    .getByRole("group", { name: en.wordbook.focus.slipsTitle })
    .getByRole("link");

  await expectHydrated(study);
  await study.click();
  await expect(page).toHaveURL(/\/study\/session\?deck=slips$/);
  await studyHydrated(page);
  await expect(deck).toContainText(`${en.study.sets.slips}5`);
  await expect(type).toContainText(en.modes["word-strike"].toUpperCase());
  await expect(option(page, en.study.board.direction)).toContainText(TO_TARGET);
  await toWordbook();

  // Another link, its own board: DUE, on the TYPE this browser remembers.
  await expectHydrated(duePractise(page, 5));
  await duePractise(page, 5).click();
  await expect(page).toHaveURL("/study/session?deck=due");
  await studyHydrated(page);
  await expect(deck).toContainText(`${en.study.sets.due}5`);
  await expect(type).toContainText(flashcards);
});

test("ONE LETTER OFF drops a word typed right since, and under a drill's five words STUDY opens FLASHCARDS", async ({
  page,
  signedIn,
}) => {
  const [a, b, gone] = WORDS.slice(10, 13);

  await seedHistory(signedIn.id, [
    { daysAgo: 2, answerBy: "type", rounds: [slip(a), slip(b), slip(gone)] },
    { daysAgo: 1, answerBy: "type", rounds: [right(gone)] },
  ]);
  await openWordbook(page);

  const part = focus(page).getByRole("group", {
    name: en.wordbook.focus.slipsTitle,
  });

  // One slip each: the later one is the row.
  await expect(
    part.getByRole("img", {
      name: t("wordbook.focus.slipsRow", {
        word: b.target,
        typed: `${b.target}q`,
      }),
    }),
  ).toBeVisible();
  await expect(part).toContainText(t("wordbook.focus.slipsWords", { n: 2 }));
  await expect(part).toContainText(t("wordbook.focus.slipsCount", { n: 2 }));

  const study = part.getByRole("link", {
    name: t("wordbook.focus.slipsStudyAria", { n: 2, word: b.target }),
  });

  await expectHydrated(study);
  await study.click();
  await expect(page).toHaveURL(/\/study\/session\?deck=slips$/);
  await expectHydrated(startStudy(page, 2));
  await expect(option(page, en.study.board.type)).toContainText(
    en.study.flashcards.toUpperCase(),
  );
  await expect(option(page, en.study.board.direction)).toContainText(TO_TARGET);
  await startStudy(page, 2).click();
  await expect(
    page.getByRole("heading", {
      name: t("study.sessionTitle", { set: en.study.sets.slips }),
    }),
  ).toBeVisible();
});

test("study mode's ?type=gap-guard, with cards due, opens on a deck GAP GUARD plays and shows it on TYPE", async ({
  page,
  signedIn,
}) => {
  // Two DUE cards, too few for the drill.
  await seedHistory(signedIn.id, [
    { daysAgo: 1, rounds: WORDS.slice(0, 2).map((w) => wrong(w)) },
  ]);
  await openStudy(page, "/study/session?type=gap-guard");

  await expect(page).toHaveURL(/\/study\/session$/);
  await expect(option(page, en.study.board.type)).toContainText(
    en.modes["gap-guard"].toUpperCase(),
  );
  await expect(option(page, en.study.board.deck)).not.toContainText(
    en.study.sets.due,
  );
});

test("PROGRESS's counts jump to their groups, over its weekly charts", async ({
  page,
  signedIn,
}) => {
  const solid = WORDS[22];
  const missed = WORDS.slice(1, 4);

  await seedHistory(signedIn.id, [
    ...[60, 55, 40].map((daysAgo) => ({ daysAgo, rounds: [right(solid)] })),
    {
      daysAgo: 1,
      rounds: [right(solid), ...missed.map((w) => wrong(w))],
    },
  ]);
  await openWordbook(page);

  await expect(progress(page)).toContainText(
    t("wordbook.progress.weeks", { n: 6 }),
  );
  await expect(
    progress(page).getByRole("img", {
      name: new RegExp(
        `^Solid items by week, from \\d+ 5 weeks ago to 1 this week$`,
      ),
    }),
  ).toBeVisible();
  // Six bars: the oldest ended five weeks ago.
  await expect(progress(page)).toContainText(
    t("wordbook.progress.weeksAgo", { n: 5 }),
  );
  await expect(
    progress(page).getByRole("link", {
      name: t("wordbook.progress.countAria", { n: 3, label: "due" }),
    }),
  ).toBeVisible();

  const toSolid = progress(page).getByRole("link", {
    name: t("wordbook.progress.countAria", { n: 1, label: "solid" }),
  });

  await expectHydrated(toSolid);
  await toSolid.click();
  await expect(page).toHaveURL(/#group-solid$/);
  await expect(group(page, "solid")).toBeInViewport();
});

test("PROGRESS's two weekly bars read last week and this week", async ({
  page,
  signedIn,
}) => {
  const word = WORDS[22];

  await seedHistory(signedIn.id, [
    { daysAgo: 8, rounds: [right(word)] },
    { daysAgo: 1, rounds: [right(word)] },
  ]);
  await openWordbook(page);

  await expect(progress(page)).toContainText(
    t("wordbook.progress.weeks", { n: 2 }),
  );
  await expect(
    progress(page).getByRole("img", {
      name: /^Solid items by week, from \d+ last week to \d+ this week$/,
    }),
  ).toBeVisible();
  await expect(progress(page)).toContainText(
    t("wordbook.progress.weeksAgo", { n: 1 }),
  );
});

test("DUE TODAY counts the DUE items and PROGRESS the ones due tomorrow, both following the search", async ({
  page,
  signedIn,
}) => {
  // el amor ("love") comes due in about 23 hours: right once 2 days ago
  // (its recall falls under 90% 3 days after, ADR 0039). la familia comes
  // due later, el hermano ("brother") and la cabeza are DUE.
  const [tomorrow, later, ...missed] = [30, 31, 34, 35].map((i) => WORDS[i]);

  await seedHistory(signedIn.id, [
    { daysAgo: 2, rounds: [right(tomorrow)] },
    { daysAgo: 2, rounds: [right(later)] },
    { daysAgo: 1, rounds: [right(later), ...missed.map((w) => wrong(w))] },
  ]);
  await openWordbook(page);

  // Too few for a practice duel: the disabled block shows the counts, and
  // only its accessible name says why (#944).
  const dueOff = (n: number, tomorrow: number) =>
    focus(page).getByRole("button", {
      name: t("wordbook.focus.dueOffAria", {
        n,
        need: PRACTICE_MIN_MISSED,
        tomorrow,
      }),
    });
  const dueTomorrow = (n: number) =>
    progress(page).getByText(t("wordbook.progress.tomorrow", { n }));

  await expect(dueOff(2, 1)).toBeDisabled();
  await expect(dueOff(2, 1)).toContainText(
    t("wordbook.focus.dueOff", { n: 2, tomorrow: 1 }),
  );
  await expect(dueTomorrow(1)).toBeVisible();
  await expect(
    progress(page).getByRole("link", {
      name: t("wordbook.progress.dueTomorrowAria", { n: 2, tomorrow: 1 }),
    }),
  ).toBeVisible();
  // No item has been missed often enough to be a trouble word.
  await expect(
    focus(page).getByText(en.wordbook.focus.noTrouble),
  ).toBeVisible();

  const search = page.getByRole("searchbox", { name: en.wordbook.search });

  await expectHydrated(search);
  await search.fill("love");
  await expect(dueTomorrow(1)).toBeVisible();
  await expect(dueOff(0, 1)).toBeVisible();

  await search.fill("brother");
  await expect(dueOff(1, 0)).toBeVisible();
  await expect(progress(page)).not.toContainText(/TOMORROW/);
  // Trouble words ignore the search.
  await expect(
    focus(page).getByText(en.wordbook.focus.noTrouble),
  ).toBeVisible();
});

test("a word picked from four comes back sooner than a typed one (#1246)", async ({
  page,
  signedIn,
}) => {
  // Both right once yesterday: picked in Multiple choice, la puerta ("door")
  // comes due in about 23 hours (FSRS's Hard); typed in Word Strike, la
  // semana ("week") in about 47 (Good, ADR 0039).
  const [picked, typed] = [41, 42].map((i) => WORDS[i]);

  await seedHistory(signedIn.id, [
    {
      daysAgo: 1,
      minigameId: "multiple-choice",
      answerBy: "pick",
      rounds: [right(picked)],
    },
    {
      daysAgo: 1,
      answerBy: "type",
      rounds: [right(typed)],
    },
  ]);
  await openWordbook(page);

  const dueTomorrow = (n: number) =>
    progress(page).getByText(t("wordbook.progress.tomorrow", { n }));

  await expect(dueTomorrow(1)).toBeVisible();

  const search = page.getByRole("searchbox", { name: en.wordbook.search });

  await expectHydrated(search);
  await search.fill(picked.base[0]);
  await expect(dueTomorrow(1)).toBeVisible();

  await search.fill(typed.base[0]);
  await expect(wordRow(page, typed.target)).toBeVisible();
  await expect(progress(page)).not.toContainText(/TOMORROW/);
});
