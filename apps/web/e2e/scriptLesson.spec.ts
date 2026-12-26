import { SCRIPT_LESSON } from "@fluency-arcade/core/config/game";
import { toneSyllables } from "@fluency-arcade/core/features/script/tones";
import { en } from "@fluency-arcade/core/i18n/en";
import kana from "@fluency-arcade/core/packs/ja-en/script.json";
import letters from "@fluency-arcade/core/packs/ko-en/script.json";
import type { ScriptTones, WordItem } from "@fluency-arcade/core/packs/types";
import characters from "@fluency-arcade/core/packs/zh-en/script.json";
import tones from "@fluency-arcade/core/packs/zh-en/tones.json";
import words from "@fluency-arcade/core/packs/zh-en/words.json";
import { expect, type Page } from "@playwright/test";

import { test } from "./fixtures/guest";
import { lastSaid } from "./fixtures/heard";
import { expectHydrated } from "./fixtures/hydration";
import { t } from "./fixtures/text";

/**
 * The script lesson at `/read` (#995), on the Korean pack: MEET's tiles
 * said in the pack's voice, the drill, and the next group; and hiragana on
 * the Japanese pack (#1044); and the tones, then the characters, on the
 * Chinese pack (#1045). The level check test opens it from NOT YET.
 */
test.use({ guestPack: "ko-en", voiceLang: "ko-KR" });

const sounds = (page: Page) =>
  page.getByRole("group", { name: en.script.sounds });

const round = (page: Page, n: number) =>
  page.getByRole("img", {
    name: t("script.progress", { n, of: SCRIPT_LESSON.drillRounds }),
  });

type Letter = (typeof letters)[number];

/** The drilled letter, read from its button's name. */
async function drilled<L extends Letter>(page: Page, chart: readonly L[]) {
  const hear = t("script.sayLetter", { letter: "" });
  const name = await page
    .getByRole("button", { name: new RegExp(`${hear}$`) })
    .getAttribute("aria-label");
  const letter = chart.find((l) => `${l.letter}${hear}` === name);

  if (!letter) {
    throw new Error(`No drilled letter in "${String(name)}"`);
  }

  return letter;
}

/** Picks round `n`'s right sound with its number key, or a wrong one by tap, then waits out the beat. */
async function answer(
  page: Page,
  n: number,
  right: boolean,
  chart: readonly Letter[] = letters,
) {
  await expect(round(page, n)).toBeVisible();

  const letter = await drilled(page, chart);
  const options = await sounds(page).getByRole("button").allTextContents();
  // A choice button's text starts with its number key.
  const index = options.findIndex((o) => o.slice(1) === letter.sound);

  if (right) {
    await page.keyboard.press(String(index + 1));
  } else {
    await sounds(page)
      .getByRole("button")
      .nth(index === 0 ? 1 : 0)
      .click();
    await expect.poll(() => lastSaid(page)).toBe(letter.say);
  }

  await page.clock.fastForward(SCRIPT_LESSON.wrongBeatMs);
}

test("LEARN HANGUL: MEET says each letter, the drill marks a wrong pick and says the letter, then group 2 opens", async ({
  page,
  isMobile,
}) => {
  await page.goto("/read");
  await expect(
    page.getByRole("heading", { name: en.script.hangul.title }),
  ).toBeVisible();
  await expect(
    page.getByRole("list", { name: t("script.chart", { done: 0, total: 40 }) }),
  ).toBeVisible();

  // ㅓ is said with the silent ㅇ, ㄱ (group 2) with ㅏ.
  const eo = page.getByRole("button", {
    name: t("script.letter", { letter: "ㅓ", sound: "eo" }),
  });

  await expectHydrated(eo);
  await eo.click();
  await expect(eo).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => lastSaid(page)).toBe("어");

  await page
    .getByRole("button", { name: en.script.practise, exact: true })
    .click();

  for (let n = 1; n <= SCRIPT_LESSON.drillRounds; n++) {
    await answer(page, n, n !== 2);
  }

  await expect(
    // A phone shows the group's short text.
    page.getByText(
      t(isMobile ? "script.groupShort" : "script.group", { n: 2, of: 8 }),
    ),
  ).toBeVisible();
  await expect(
    page.getByRole("list", { name: t("script.chart", { done: 5, total: 40 }) }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", {
      name: t("script.letter", { letter: "ㄱ", sound: "g" }),
    }),
  ).toBeVisible();
});

/** Plays LEARN HANGUL's eight groups by keyboard, every round right, up to HANGUL DONE. */
async function playHangul(page: Page) {
  await expectHydrated(
    page.getByRole("button", { name: en.script.practise, exact: true }),
  );

  for (let group = 1; group <= 8; group++) {
    // Focus is on PRACTISE each time MEET opens, the last drill's answers gone.
    await expect(
      page.getByRole("button", { name: en.script.practise, exact: true }),
    ).toBeFocused();
    await page.keyboard.press("Enter");

    for (let n = 1; n <= SCRIPT_LESSON.drillRounds; n++) {
      await answer(page, n, true);
    }
  }

  await expect(
    page.getByRole("heading", { name: en.script.hangul.done }),
  ).toBeVisible();
}

test("LEARN HANGUL by keyboard alone: Enter on PRACTISE, keys 1 to 4, through HANGUL DONE, AGAIN and PLAY", async ({
  page,
}) => {
  await page.goto("/read");
  await playHangul(page);
  await expect(
    page.getByRole("list", {
      name: t("script.chart", { done: 40, total: 40 }),
    }),
  ).toBeVisible();
  const play = page.getByRole("link", { name: en.script.play });

  // PLAY leaves as BACK does: to `/` when the lesson wasn't opened from a retake.
  await expect(play).toBeFocused();
  await expect(play).toHaveAttribute("href", "/");

  await page.getByRole("button", { name: en.script.again }).click();
  await expect(
    page.getByRole("list", { name: t("script.chart", { done: 0, total: 40 }) }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", {
      name: t("script.letter", { letter: "ㅏ", sound: "a" }),
    }),
  ).toBeVisible();
});

test("opened from LESSONS, BACK, SKIP and Escape go back there, and the last button reads LESSONS (#1343)", async ({
  page,
}) => {
  const TOPICS = "/study/lessons";

  await page.goto(TOPICS);

  const tile = page.getByRole("link", { name: en.script.hangul.title });

  await expectHydrated(tile);
  await tile.click();
  await expect(page).toHaveURL("/read?from=lessons");
  await expect(
    page.getByRole("link", { name: en.script.skip, exact: true }),
  ).toHaveAttribute("href", TOPICS);

  const back = page.getByRole("link", { name: en.nav.backAria });

  await expectHydrated(back);
  await back.click();
  await expect(page).toHaveURL(TOPICS);

  await page.goto("/read?from=lessons");
  await expectHydrated(
    page.getByRole("button", { name: en.script.practise, exact: true }),
  );
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(TOPICS);

  await page.goto("/read?from=lessons");
  await playHangul(page);

  // No PLAY: the last button goes back to the topics screen, by its name.
  await expect(page.getByRole("link", { name: en.script.play })).toHaveCount(0);

  const last = page.getByRole("link", { name: en.lessons.title, exact: true });

  await expect(last).toBeFocused();
  await last.click();
  await expect(page).toHaveURL(TOPICS);
});

test("a number key pressed the moment the next round shows picks in it", async ({
  page,
}) => {
  await page.goto("/read");
  const practise = page.getByRole("button", {
    name: en.script.practise,
    exact: true,
  });

  await expectHydrated(practise);
  await practise.click();
  await expect(round(page, 1)).toBeVisible();

  // Presses 1 from inside the page as soon as round 2 is in the DOM, before
  // React's passive effects run: a real key can land there too (#1199).
  await page.evaluate(
    (label) => {
      const observer = new MutationObserver(() => {
        if (document.querySelector(`[role="img"][aria-label="${label}"]`)) {
          observer.disconnect();
          window.dispatchEvent(new KeyboardEvent("keydown", { key: "1" }));
        }
      });

      observer.observe(document.body, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ["aria-label"],
      });
    },
    t("script.progress", { n: 2, of: SCRIPT_LESSON.drillRounds }),
  );
  await answer(page, 1, true);

  await expect(round(page, 2)).toBeVisible();
  await page.clock.fastForward(SCRIPT_LESSON.wrongBeatMs);
  await expect(round(page, 3)).toBeVisible();
});

test.describe("on the Japanese pack", () => {
  test.use({ guestPack: "ja-en", voiceLang: "ja-JP" });

  test("LEARN HIRAGANA: 46 kana in 10 groups, each said as itself; group 1's drill opens group 2", async ({
    page,
    isMobile,
  }) => {
    await page.goto("/read");
    await expect(
      page.getByRole("heading", { name: en.script.japanese.title }),
    ).toBeVisible();
    await expect(
      page.getByRole("list", {
        name: t("script.chart", { done: 0, total: 46 }),
      }),
    ).toBeVisible();

    const u = page.getByRole("button", {
      name: t("script.letter", { letter: "う", sound: "u" }),
    });

    await expectHydrated(u);
    await u.click();
    await expect.poll(() => lastSaid(page)).toBe("う");

    await page
      .getByRole("button", { name: en.script.practise, exact: true })
      .click();

    for (let n = 1; n <= SCRIPT_LESSON.drillRounds; n++) {
      await answer(page, n, n !== 2, kana);
    }

    await expect(
      page.getByText(
        t(isMobile ? "script.groupShort" : "script.group", { n: 2, of: 10 }),
      ),
    ).toBeVisible();
    await expect(
      page.getByRole("list", {
        name: t("script.chart", { done: 5, total: 46 }),
      }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", {
        name: t("script.letter", { letter: "か", sound: "ka" }),
      }),
    ).toBeVisible();
  });
});

test.describe("on the Chinese pack", () => {
  test.use({ guestPack: "zh-en", voiceLang: "zh-CN" });

  const syllables = toneSyllables(words as WordItem[], tones as ScriptTones);
  const tonePicks = (page: Page) =>
    page.getByRole("group", { name: en.script.tonesLabel });

  test("LEARN CHINESE: FOUR TONES said on tap, the tone drill, then group 1's characters drilled by meaning", async ({
    page,
  }) => {
    await page.goto("/read");
    await expect(
      page.getByRole("heading", { name: en.script.han.title }),
    ).toBeVisible();
    await expect(
      page.getByText(en.script.tones, { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: t("script.tonesHeading", { n: 4 }) }),
    ).toBeVisible();
    // Characters aren't a closed set: no chart strip.
    await expect(page.getByRole("main").getByRole("list")).toHaveCount(0);

    const ma = page.getByRole("button", {
      name: t("script.toneLabel", {
        n: 3,
        syllable: "mǎ",
        example: "马",
        meaning: "horse",
      }),
    });

    await expectHydrated(ma);
    await ma.click();
    await expect(ma).toHaveAttribute("aria-pressed", "true");
    await expect.poll(() => lastSaid(page)).toBe("马");

    await page
      .getByRole("button", { name: en.script.practise, exact: true })
      .click();

    let before = "马";

    for (let n = 1; n <= SCRIPT_LESSON.drillRounds; n++) {
      await expect(round(page, n)).toBeVisible();
      // Each round plays its syllable as it opens, none twice in a drill.
      await expect.poll(() => lastSaid(page)).not.toBe(before);

      const said = await lastSaid(page);
      const tone = syllables.find((x) => x.say === said)?.tone ?? 0;

      if (n === 2) {
        await tonePicks(page)
          .getByRole("button", {
            name: t("script.tonePick", { n: (tone % 4) + 1 }),
          })
          .click();
      } else {
        await page.keyboard.press(String(tone));
      }

      before = said;
      await page.clock.fastForward(SCRIPT_LESSON.wrongBeatMs);
    }

    await expect(
      page.getByRole("heading", { name: t("script.han.meet", { n: 5 }) }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", {
        name: t("script.character", {
          letter: "子",
          sound: "zǐ",
          meaning: "child",
        }),
      }),
    ).toBeVisible();

    await page
      .getByRole("button", { name: en.script.practise, exact: true })
      .click();

    const letter = await drilled(page, characters);
    const meanings = page.getByRole("group", { name: en.script.meanings });
    const pinyin = page.getByText(letter.sound, { exact: true });

    await expect(pinyin).toBeHidden();
    await meanings
      .getByRole("button")
      .filter({ hasNotText: letter.meaning })
      .first()
      .click();
    await expect(pinyin).toBeVisible();
    await expect.poll(() => lastSaid(page)).toBe(letter.say);
  });

  test("PRACTISE pressed before the voices are known waits for them, then opens the tone drill", async ({
    context,
    page,
  }) => {
    // Chrome's way: no voices at first, then they arrive with `voiceschanged`.
    await context.addInitScript(() => {
      const synth = window.speechSynthesis;
      const voices = synth.getVoices.bind(synth);
      let arrived = false;

      synth.getVoices = () => (arrived ? voices() : []);
      Object.assign(window, {
        e2eVoicesArrive: () => {
          arrived = true;
          synth.dispatchEvent(new Event("voiceschanged"));
        },
      });
    });
    await page.goto("/read");

    const practise = page.getByRole("button", {
      name: en.script.practise,
      exact: true,
    });

    // Seen hydrated at once, well inside the second the voices are waited for.
    await expectHydrated(practise, [50]);
    // Time stops, so the voices aren't given up for none while PRACTISE waits.
    await page.clock.pauseAt(await page.evaluate(() => Date.now() + 200));
    await practise.click();
    await expect(
      page.getByRole("heading", { name: t("script.tonesHeading", { n: 4 }) }),
    ).toBeVisible();
    await page.evaluate(() => {
      (window as unknown as { e2eVoicesArrive: () => void }).e2eVoicesArrive();
    });
    await expect(round(page, 1)).toBeVisible();
    // The first round plays its syllable once the voice is known.
    await expect
      .poll(async () => {
        const said = await lastSaid(page);

        return syllables.some((x) => x.say === said);
      })
      .toBe(true);
  });

  test.describe("with no Chinese voice", () => {
    test.use({ voiceLang: "ko-KR" });

    test("PRACTISE on TONES goes straight to group 1's characters", async ({
      page,
    }) => {
      await page.goto("/read");

      const practise = page.getByRole("button", {
        name: en.script.practise,
        exact: true,
      });

      await expectHydrated(practise);
      await practise.click();
      await expect(
        page.getByRole("heading", { name: t("script.han.meet", { n: 5 }) }),
      ).toBeVisible();
    });

    test("a double-click on AGAIN at CHINESE DONE opens TONES, not past them", async ({
      page,
    }) => {
      // All 20 groups and their 160 drill rounds to reach CHINESE DONE.
      test.slow();
      await page.goto("/read");

      const practise = page.getByRole("button", {
        name: en.script.practise,
        exact: true,
      });

      await expectHydrated(practise);
      await practise.click();

      for (let group = 1; group <= 20; group++) {
        await practise.click();

        for (let n = 1; n <= SCRIPT_LESSON.drillRounds; n++) {
          await expect(round(page, n)).toBeVisible();

          // With no voice the drilled character is the only one marked with its language.
          const shown = await page
            .getByRole("main")
            .locator("[lang]")
            .textContent();
          const meaning = characters.find((c) => c.letter === shown)?.meaning;

          await page
            .getByRole("group", { name: en.script.meanings })
            .getByRole("button", { name: meaning, exact: true })
            .click();
          await page.clock.fastForward(SCRIPT_LESSON.wrongBeatMs);
        }
      }

      await expect(
        page.getByRole("heading", { name: en.script.han.done }),
      ).toBeVisible();
      await page.getByRole("button", { name: en.script.again }).dblclick();
      await expect(
        page.getByRole("heading", { name: t("script.tonesHeading", { n: 4 }) }),
      ).toBeVisible();
    });
  });
});

test.describe("on a pack with no script lesson", () => {
  test.use({ guestPack: "es-en", voiceLang: "es-ES" });

  test("/read goes to /", async ({ page }) => {
    await page.goto("/read");
    await expect(page).toHaveURL("/");
  });
});
