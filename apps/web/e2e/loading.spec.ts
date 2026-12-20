import { DAILY_ITEMS, STUDY } from "@fluency-arcade/core/config/game";
import { en } from "@fluency-arcade/core/i18n/en";
import { ko } from "@fluency-arcade/core/i18n/ko";
import {
  type Browser,
  expect,
  type Locator,
  type Page,
} from "@playwright/test";

import { test as guest } from "./fixtures/guest";
import {
  LONGEST,
  longestTwoGames,
  right,
  seedHistory,
  sixWays,
  WORDS,
  wrong,
} from "./fixtures/history";
import { expectHydrated } from "./fixtures/hydration";
import { test as signedIn } from "./fixtures/signedIn";
import { option, studyBoard } from "./fixtures/study";
import { t } from "./fixtures/text";

/**
 * Loading states (docs/standards/loading-states.md section 3, #458): each page's skeleton
 * puts the screen's main frame where the loaded screen has it, so nothing
 * moves when the pack and the account arrive. The skeleton is the page's
 * static shell; with JavaScript off React never swaps the streamed screen
 * in, so a second browser with it off keeps the skeleton on show.
 */

/**
 * The page at `url` as its static shell paints it, in a browser like `page`'s
 * with JavaScript off. `status: false` for a fallback with no LOADING line
 * (the hub's).
 */
async function staticShell(
  page: Page,
  browser: Browser,
  url: string,
  { status = true } = {},
) {
  const {
    viewport,
    userAgent,
    deviceScaleFactor,
    isMobile,
    hasTouch,
    baseURL,
  } = guest.info().project.use;
  const context = await browser.newContext({
    // The page's own size, when a test narrows it.
    viewport: page.viewportSize() ?? viewport,
    userAgent,
    deviceScaleFactor,
    isMobile,
    hasTouch,
    baseURL,
    javaScriptEnabled: false,
  });

  await context.addCookies(await page.context().cookies());
  const shell = await context.newPage();

  await shell.goto(url);

  if (status) {
    await expect(shell.getByRole("status")).toHaveText(en.nav.loading);
  }

  // Measured in the pixel font, as the loaded page is.
  await shell.evaluate(() => document.fonts.ready);

  return shell;
}

/**
 * The skeleton's `nth` element in `classes`: those of a loaded element that
 * the skeleton uses too. `scope` is where the skeleton is: an `inert` part,
 * or the whole page for a fallback that is the screen with no words yet (the
 * hub's, the language step's).
 */
async function skeletonPart(
  shell: Page,
  classes: string,
  nth = 0,
  scope = "[inert]",
) {
  const selector = await shell.evaluate(
    ([list, root]) => {
      const used = new Set(
        [...document.querySelectorAll(`${root} *`)].flatMap((el) => [
          ...el.classList,
        ]),
      );

      return list
        .split(/\s+/)
        .filter((c) => used.has(c))
        .map((c) => `.${CSS.escape(c)}`)
        .join("");
    },
    [classes, scope],
  );

  expect(selector, `the skeleton has no part in "${classes}"`).not.toBe("");

  return shell.locator(`${scope} ${selector}`).nth(nth);
}

type Side = "x" | "y" | "width" | "height";

/**
 * A loaded part to find in the skeleton: its `nth` part with the same
 * classes, compared on `sides` (by default where it sits and how wide).
 */
type Part = { at: Locator; nth?: number; sides?: readonly Side[] };

/**
 * Each of `frames` on the loaded page sits where its part sits in the
 * skeleton, as wide, to within a pixel. Heights are left out unless a
 * part asks for them: a part may grow downwards once its words arrive
 * without moving anything above it.
 */
async function expectNoShift(
  page: Page,
  browser: Browser,
  url: string,
  frames: (Locator | Part)[],
  { status = true, scope = "[inert]" } = {},
) {
  const loaded = [];

  for (const frame of frames) {
    const {
      at,
      nth = 0,
      sides = ["x", "y", "width"],
    } = "at" in frame ? frame : { at: frame };

    await expect(at).toBeVisible();
    loaded.push({
      box: await at.boundingBox(),
      classes: (await at.getAttribute("class")) ?? "",
      nth,
      sides,
    });
  }

  const shell = await staticShell(page, browser, url, { status });

  for (const { box, classes, nth, sides } of loaded) {
    const part = await skeletonPart(shell, classes, nth, scope);
    const shown = await part.boundingBox();

    expect(box).not.toBeNull();
    expect(shown).not.toBeNull();

    for (const side of sides) {
      const moved = Math.abs((shown?.[side] ?? 0) - (box?.[side] ?? 0));

      expect(
        moved,
        `${side} of "${classes}" ${String(nth)}`,
      ).toBeLessThanOrEqual(1);
    }
  }

  await shell.context().close();
}

guest("ARCADE: the cards don't move", async ({ page, browser }) => {
  await page.goto("/arcade");
  const list = page.getByRole("navigation", {
    name: en.arcadePage.listLabel,
  });

  await expect(list.getByRole("link").first()).toBeVisible();
  // The skeleton has the same links: measure once the streamed cards have replaced it.
  await expect(page.locator("[inert]")).toHaveCount(0);

  await expectNoShift(page, browser, "/arcade", [list]);
});

const ALL_SIDES = ["x", "y", "width", "height"] as const;

// The Korean speakers' course has no story mode: its hub keeps STORY's slot
// empty, so the cards stay where the fallback, which can't know the course,
// draws them (#1059). The Korean words still resize boxes the shell drew at
// the English words' size, a follow-up; this checks the cards.
guest.describe("on the Korean speakers' course", () => {
  guest.use({
    guestPack: "en-ko",
    extraHTTPHeaders: { "accept-language": "ko-KR" },
  });

  guest("the hub's cards don't move", async ({ page, browser }) => {
    await page.goto("/");
    const card = (name: string) =>
      page.getByRole("link", { name: new RegExp(name) });

    await expect(card(ko.nav.arcade)).toBeVisible();
    await expectNoShift(
      page,
      browser,
      "/",
      [
        { at: card(ko.nav.arcade), sides: ALL_SIDES },
        { at: card(ko.nav.study), sides: ALL_SIDES },
      ],
      { status: false, scope: "body" },
    );
  });
});

// The language step's shell can't know the player language: its tile area
// and heading take the same room for every one (#1059). CONTINUE's width
// follows its word, a follow-up; where it sits doesn't.
for (const { speaks, heading } of [
  { speaks: "ko-KR", heading: ko.nav.languageHeading },
  { speaks: "en-GB", heading: en.nav.languageHeading },
] as const) {
  guest.describe(`for a browser asking for ${speaks}`, () => {
    guest.use({ extraHTTPHeaders: { "accept-language": speaks } });

    guest(
      "the language step's heading, tiles and CONTINUE don't move",
      async ({ page, browser }) => {
        await page.goto("/language");
        const title = page.getByRole("heading", { name: heading });

        await expect(page.getByRole("radio").first()).toBeVisible();
        await expectNoShift(
          page,
          browser,
          "/language",
          [
            { at: title, sides: ALL_SIDES },
            {
              at: page.getByRole("radiogroup").locator(".."),
              sides: ALL_SIDES,
            },
            {
              at: page.getByRole("button", { name: /CONTINUE|계속/ }),
              sides: ["y", "height"],
            },
          ],
          { status: false, scope: "body" },
        );
      },
    );
  });
}

// The static shell can't know the pack, so `/read`'s skeleton is only what every lesson shares (#1044).
for (const { pack, voice, script } of [
  { pack: "ko-en", voice: "ko-KR", script: "hangul" },
  { pack: "ja-en", voice: "ja-JP", script: "japanese" },
] as const) {
  guest.describe(`on the ${pack} pack`, () => {
    guest.use({ guestPack: pack, voiceLang: voice });

    guest(
      `${en.script[script].title}: BACK and SKIP don't move`,
      async ({ page, browser }) => {
        await page.goto("/read");
        await expect(
          page
            .getByRole("group", { name: en.script.meetLabel })
            .getByRole("button"),
        ).toHaveCount(5);
        await expect(page.locator("[inert]")).toHaveCount(0);

        const all = ["x", "y", "width", "height"] as const;

        await expectNoShift(page, browser, "/read", [
          { at: page.getByRole("link", { name: en.nav.backAria }), sides: all },
          {
            at: page.getByRole("link", { name: en.script.skip }),
            sides: all,
          },
        ]);
      },
    );
  });
}

signedIn(
  "Daily: BACK, the heading and START QUIZ don't move",
  async ({ page, browser }) => {
    await page.goto("/daily");
    await expect(
      page
        .getByRole("list", { name: en.daily.learn.listAria })
        .getByRole("listitem"),
    ).toHaveCount(DAILY_ITEMS);

    await expectNoShift(page, browser, "/daily", [
      page.getByRole("link", { name: en.nav.backAria }),
      page.getByRole("heading", { name: en.daily.tag, level: 1 }).locator(".."),
      page.getByRole("heading", {
        name: t("daily.learn.title", { n: DAILY_ITEMS }),
      }),
      page.getByRole("link", { name: en.daily.learn.startQuiz }),
    ]);
  },
);

signedIn(
  "Daily quiz: BACK, the DAILY strip, the count and the board don't move",
  async ({ page, browser }) => {
    await page.goto("/daily/quiz");
    await expect(page.getByRole("button", { name: en.start })).toBeVisible();

    await expectNoShift(page, browser, "/daily/quiz", [
      page.getByRole("button", { name: en.nav.backAria, exact: true }),
      page.getByRole("heading", { name: en.daily.tag, level: 1 }).locator(".."),
      page.getByText(t("daily.itemCount", { n: 1, total: DAILY_ITEMS })),
      page
        .getByRole("img", { name: `${en.score} 0` })
        // The score's box, the HUD, then the board.
        .locator("xpath=ancestor::div[3]"),
    ]);
  },
);

/** Study mode's rows, YOUR SESSION and START, as `start` reads for this account. */
const studyFrames = (page: Page, start: Locator) => [
  studyBoard(page),
  ...[
    en.study.board.deck,
    en.study.board.level,
    en.study.board.direction,
    en.study.board.size,
    en.study.board.type,
  ].map((label, nth) => ({ at: option(page, label), nth })),
  page.getByRole("region", { name: en.study.board.session }),
  start,
];

signedIn(
  "Study: the board's rows, YOUR SESSION and START don't move",
  async ({ page, browser }) => {
    await page.goto("/study");
    const start = page.getByRole("button", {
      name: t("study.studyCount", { n: STUDY.size }),
    });

    await expectHydrated(start);
    await expectNoShift(page, browser, "/study", studyFrames(page, start));
  },
);

guest(
  "Study as a guest: the locked rows, YOUR SESSION and START don't move",
  async ({ page, browser }) => {
    await page.goto("/study");
    const start = page.getByText(en.study.signInToStudy, { exact: true });

    await expect(page.getByText(en.study.guestTitle)).toBeVisible();
    await expectNoShift(page, browser, "/study", studyFrames(page, start));
  },
);

/** `text` is painted in the static shell: shown, and not drawn in a see-through colour. */
async function expectPainted(shell: Page, text: string) {
  const word = shell.getByText(text, { exact: true }).locator("visible=true");

  await expect(word.first()).toBeVisible();
  const colours = await word
    .first()
    .evaluate((el) => [
      getComputedStyle(el).color,
      getComputedStyle(el).webkitTextFillColor,
    ]);

  for (const colour of colours) {
    expect(colour).not.toMatch(/rgba\(.*,\s*0\)|transparent/);
  }
}

guest(
  "fixed text is in the first paint: the hub's cards and a skeleton's words (#485, #819)",
  async ({ page, browser }) => {
    await page.goto("/");
    const hub = await staticShell(page, browser, "/", { status: false });

    // STORY waits in its place, as the hub's cards do for a pack with scenes (#819).
    await expectPainted(hub, en.nav.story);
    await expectPainted(hub, en.nav.arcade);
    await hub.context().close();

    const arcade = await staticShell(page, browser, "/arcade");

    await expectPainted(arcade, en.arcadePage.lines.wordbies);
    await arcade.context().close();

    const study = await staticShell(page, browser, "/study");
    // A phone shows YOUR SESSION as a line over START, without its label.
    const phone = (page.viewportSize()?.width ?? 0) < 600;

    for (const label of [
      en.study.board.deck,
      en.study.board.level,
      en.study.board.direction,
      en.study.board.size,
      en.study.board.type,
      ...(phone ? [] : [en.study.board.session]),
    ]) {
      await expectPainted(study, label);
    }

    await study.context().close();

    const wordbies = await staticShell(page, browser, "/arcade/wordbies");

    await expectPainted(wordbies, en.you);
    await wordbies.context().close();
  },
);

guest(
  "an arcade game's skeleton has no name plate, as the loaded game (#903)",
  async ({ page, browser }) => {
    await page.goto("/");
    // An arcade game has no name plate (#821), loading or loaded.
    const arcade = await staticShell(page, browser, "/arcade/dance-off");

    await expect(arcade.locator("[inert] h1")).toHaveCount(0);
    await arcade.context().close();
  },
);

signedIn(
  "Daily: the learn screen's frame is in the first paint (#502)",
  async ({ page, browser }) => {
    await page.goto("/");
    const shell = await staticShell(page, browser, "/daily");
    // With JavaScript off the streamed screen stays in Next's hidden div:
    // only what is shown counts.
    const shown = (text: string) =>
      shell.getByText(text, { exact: true }).locator("visible=true");

    // BACK's word is hidden on a phone: its link, named for screen readers, is there.
    await expect(
      shell
        .locator(`a[aria-label="${en.nav.backAria}"]`)
        .locator("visible=true"),
    ).toBeVisible();
    await expect(shell.locator("h1").locator("visible=true")).toHaveText(
      en.daily.tag,
    );
    await expect(
      shown(t("daily.learn.title", { n: DAILY_ITEMS })),
    ).toBeVisible();
    await expect(shown(en.daily.learn.startQuiz)).toBeVisible();
    await shell.context().close();
  },
);

/**
 * Every part of a word stats page that streams in, for a word answered in
 * `rows` games or more (`games` in all): the head's texts on their place
 * and height (their blocks are narrower), the tag's line, the switch and
 * chip row, TYPICAL SPEED, the first two BY GAME rows with their names,
 * counts and charts, and the key under them.
 */
function wordStatsParts(page: Page, rows: 1 | 2, games = 0): Part[] {
  // The streamed card: the skeleton's may still sit hidden in the page.
  const card = page.locator("article").filter({ visible: true });
  const text = ["x", "y", "height"] as const;
  const whole = ["x", "y", "width", "height"] as const;
  const byGame = card.locator("section").nth(1).getByRole("listitem");

  return [
    { at: card.locator("h2"), sides: text },
    // The meaning, then the label tag, whose width is its label's.
    { at: card.locator("h2 + span"), sides: text },
    { at: card.locator("h2 ~ span").nth(1), sides: ["y"] },
    { at: card.locator("p").first(), sides: text },
    {
      at: page
        .getByRole("navigation", { name: en.wordStats.rangeLabel })
        .locator(".."),
      sides: whole,
    },
    { at: page.getByRole("img").first(), sides: whole },
    ...Array.from({ length: rows }, (_, nth): Part[] => [
      { at: byGame.nth(nth), nth, sides: whole },
      { at: byGame.nth(nth).locator("> span").first(), nth, sides: text },
      { at: byGame.nth(nth).getByRole("img"), nth, sides: whole },
    ]).flat(),
    // The skeleton draws two rows, so the key under them matches a word with two games.
    ...(games === 2
      ? [
          {
            at: card.locator("p").filter({ hasText: en.wordStats.keySlower }),
            sides: whole,
          },
        ]
      : []),
  ];
}

signedIn(
  "Word stats: nothing that streams in moves, at a phone's and a desktop's width, for long words, names and counts",
  async ({ page, browser, isMobile, signedIn: player }) => {
    signedIn.slow(
      isMobile,
      "Nine word pages, each loaded and then streamed in again: 17-27s of 30s on a CI phone",
    );
    const [two, one, many] = [WORDS[30], WORDS[31], WORDS[32]];
    // The pack's longest meaning, played in every game, weak in Multiple choice.
    const [long] = WORDS.filter((w) => ![two, one, many].includes(w)).sort(
      (a, b) => (b.base[0]?.length ?? 0) - (a.base[0]?.length ?? 0),
    );

    await seedHistory(player.id, [
      { daysAgo: 2, rounds: [right(two), right(one)] },
      {
        daysAgo: 1,
        minigameId: "matching-pairs",
        rounds: [{ ...right(two), promptKind: "matchToTarget" as const }],
      },
      // "120 OF 120 RIGHT · LAST SEEN YESTERDAY" is wider than a 320px phone.
      { daysAgo: 1, rounds: Array.from({ length: 120 }, () => right(many)) },
      ...sixWays(long),
      { daysAgo: 1, rounds: [right(long), right(long), right(long)] },
      {
        daysAgo: 1,
        minigameId: "multiple-choice",
        rounds: [wrong(long), wrong(long), wrong(long)],
      },
      // The pack's longest target, of its words, phrases and grammar.
      ...longestTwoGames(),
    ]);

    for (const [word, width, rows, games] of [
      [two, null, 2, 2],
      [one, null, 1, 1],
      [many, 320, 1, 1],
      ...[320, 600, 1280].flatMap((w) => [
        [long, w, 2, 6] as const,
        [LONGEST, w, 2, 2] as const,
      ]),
    ] as const) {
      const url = `/wordbook/words/${encodeURIComponent(word.id)}`;

      if (width) {
        await page.setViewportSize({ width, height: 700 });
      }

      await page.goto(url);
      await expect(
        page.getByRole("heading", { name: word.target }),
      ).toBeVisible();

      await expectNoShift(
        page,
        browser,
        url,
        wordStatsParts(page, rows, games),
      );
    }
  },
);
