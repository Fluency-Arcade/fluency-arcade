/**
 * Unit tests for TODAY'S BOWL (#1290): the day's seed and words, the bowl
 * streak kept in the browser, and the result to share.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { LETTER_SOUP } from "../../config/letterSoup.ts";
import {
  INTERFACE_LANG_CODES,
  type InterfaceLang,
} from "../../i18n/interfaceLangs.ts";
import { seededRandom } from "../../lib/random.ts";
import { askableWords, loadPack } from "../../packs/index.ts";
import {
  afterTodaysBowl,
  bowlStreak,
  dailySeed,
  dailyWords,
  isTodaysBowl,
  NO_DAYS,
  shareDay,
  shareText,
  soupDaysOf,
  wordsFound,
} from "./soupDaily.ts";
import { startSoupDraw } from "./soupDraw.ts";

const ko = await loadPack("ko-en");

describe("dailySeed", () => {
  it("is made of the pack, the day and the difficulty", () => {
    const seed = dailySeed("ko-en", "2026-12-24", "normal");

    assert.equal(seed, dailySeed("ko-en", "2026-12-24", "normal"));
    assert.notEqual(seed, dailySeed("es-en", "2026-12-24", "normal"));
    assert.notEqual(seed, dailySeed("ko-en", "2026-12-25", "normal"));
    assert.notEqual(seed, dailySeed("ko-en", "2026-12-24", "hard"));
  });

  it("deals every player the same pots in the same order", () => {
    const deal = (day: string) => {
      const draw = startSoupDraw(
        ko,
        "normal",
        dailyWords(ko),
        seededRandom(dailySeed("ko-en", day, "normal")),
      );

      return [draw.next().pot, draw.next().pot, draw.next().pot];
    };

    assert.deepEqual(deal("2026-12-24"), deal("2026-12-24"));
    assert.notDeepEqual(deal("2026-12-24"), deal("2026-12-25"));
  });
});

describe("dailyWords", () => {
  it("are the pack's tier 1 and 2 words, less the ones drawn", () => {
    const all = dailyWords(ko)(new Set());
    const first = all[0];

    assert.ok(first);
    assert.deepEqual(
      all,
      askableWords(ko).filter((w) => w.tier <= LETTER_SOUP.dailyMaxTier),
    );
    assert.ok(all.some((w) => w.tier === 2));
    assert.ok(!dailyWords(ko)(new Set([first.id])).includes(first));
  });
});

describe("the days kept in the browser", () => {
  it("read back what was stored", () => {
    const days = { lastDay: "2026-12-24", streak: 4, done: ["normal"] };

    assert.deepEqual(soupDaysOf(JSON.stringify(days)), days);
  });

  it("are none for nothing stored, or anything else", () => {
    for (const raw of [
      null,
      "",
      "nonsense",
      "null",
      "[]",
      JSON.stringify({ lastDay: "yesterday", streak: 2, done: [] }),
      JSON.stringify({ lastDay: "2026-12-24", streak: 0, done: [] }),
      JSON.stringify({ lastDay: "2026-12-24", streak: 1.5, done: [] }),
      JSON.stringify({ lastDay: "2026-12-24", streak: 2, done: ["expert"] }),
      JSON.stringify({ lastDay: "2026-12-24", streak: 2 }),
    ]) {
      assert.deepEqual(soupDaysOf(raw), NO_DAYS, String(raw));
    }
  });
});

describe("isTodaysBowl", () => {
  const days = { lastDay: "2026-12-24", streak: 1, done: ["normal" as const] };

  it("is the day's first run in the pack at a difficulty", () => {
    assert.equal(isTodaysBowl(NO_DAYS, "2026-12-24", "normal"), true);
    assert.equal(isTodaysBowl(days, "2026-12-24", "normal"), false);
  });

  it("is each difficulty's own", () => {
    assert.equal(isTodaysBowl(days, "2026-12-24", "hard"), true);
  });

  it("comes back with the next UTC day", () => {
    assert.equal(isTodaysBowl(days, "2026-12-25", "normal"), true);
  });
});

describe("the bowl streak", () => {
  const day1 = afterTodaysBowl(NO_DAYS, "2026-12-22", "normal");

  it("is DAY 1 after the first TODAY'S BOWL finished", () => {
    assert.deepEqual(day1, {
      lastDay: "2026-12-22",
      streak: 1,
      done: ["normal"],
    });
    assert.equal(bowlStreak(day1, "2026-12-22"), 1);
  });

  it("grows by one for each day in a row", () => {
    const day2 = afterTodaysBowl(day1, "2026-12-23", "hard");

    assert.deepEqual(day2, {
      lastDay: "2026-12-23",
      streak: 2,
      done: ["hard"],
    });
    assert.equal(afterTodaysBowl(day2, "2026-12-24", "easy").streak, 3);
  });

  it("grows once a day, whatever the difficulties played", () => {
    const again = afterTodaysBowl(day1, "2026-12-22", "hard");

    assert.deepEqual(again, {
      lastDay: "2026-12-22",
      streak: 1,
      done: ["normal", "hard"],
    });
    assert.deepEqual(afterTodaysBowl(again, "2026-12-22", "hard"), again);
  });

  it("starts again at DAY 1 over a missed day", () => {
    assert.equal(afterTodaysBowl(day1, "2026-12-24", "normal").streak, 1);
  });

  it("still shows the day after, and is gone the day after that", () => {
    assert.equal(bowlStreak(day1, "2026-12-23"), 1);
    assert.equal(bowlStreak(day1, "2026-12-24"), 0);
    assert.equal(bowlStreak(NO_DAYS, "2026-12-24"), 0);
  });

  it("crosses a month and a year by the UTC calendar", () => {
    const eve = afterTodaysBowl(NO_DAYS, "2026-12-31", "normal");

    assert.equal(afterTodaysBowl(eve, "2027-01-01", "normal").streak, 2);
  });
});

describe("shareText", () => {
  const lines = {
    title: "FLUENCY ARCADE · LETTER SOUP",
    about: "KOREAN · DEC 24 · NORMAL",
    summary: "2 BOWLS · 13 WORDS · DAY 4",
    url: "https://example.test/learn/korean/letter-soup",
  };

  it("is one row per bowl in order: green for a word found, red for one left", () => {
    assert.equal(
      shareText(lines, [
        { found: 5, left: 0 },
        { found: 5, left: 0 },
        { found: 3, left: 2 },
      ]),
      [
        "FLUENCY ARCADE · LETTER SOUP",
        "KOREAN · DEC 24 · NORMAL",
        "🟩🟩🟩🟩🟩",
        "🟩🟩🟩🟩🟩",
        "🟩🟩🟩🟥🟥",
        "2 BOWLS · 13 WORDS · DAY 4",
        "https://example.test/learn/korean/letter-soup",
      ].join("\n"),
    );
  });

  it("draws at most 8 rows, then counts the rest: +1 with 9 bowls", () => {
    const bowls = Array.from({ length: 9 }, (_, i) => ({
      found: i === 8 ? 0 : 4,
      left: i === 8 ? 4 : 0,
    }));
    const rows = shareText(lines, bowls).split("\n").slice(2, -2);

    assert.equal(rows.length, 9);
    assert.deepEqual(
      rows.slice(0, 8),
      Array.from({ length: 8 }, () => "🟩🟩🟩🟩"),
    );
    assert.equal(rows[8], "+1");
  });

  it("draws 8 bowls with no count after them", () => {
    const bowls = Array.from({ length: 8 }, () => ({ found: 0, left: 4 }));

    assert.equal(shareText(lines, bowls).split("\n").length, 12);
  });

  it("draws a bowl with nothing found all red", () => {
    assert.ok(
      shareText(lines, [{ found: 0, left: 4 }]).includes("\n🟥🟥🟥🟥\n"),
    );
  });
});

describe("wordsFound", () => {
  it("counts the words found over every bowl", () => {
    assert.equal(
      wordsFound([
        { found: 5, left: 0 },
        { found: 3, left: 2 },
      ]),
      8,
    );
  });
});

describe("shareDay", () => {
  /** 24 December as each interface language writes a day and its short month, in capitals. */
  const DAYS: Record<InterfaceLang, string> = {
    en: "DEC 24",
    es: "24 DIC",
    fr: "24 DÉC.",
    pl: "24 GRU",
    de: "24. DEZ.",
    ja: "12月24日",
    ko: "12월 24일",
    zh: "12月24日",
  };

  for (const lang of INTERFACE_LANG_CODES) {
    it(`is the day and its short month as ${lang} writes them, in capitals`, () => {
      assert.equal(shareDay("2026-12-24", lang), DAYS[lang]);
    });
  }

  it("is the UTC day, whatever the time zone", () => {
    assert.equal(shareDay("2027-01-01", "en"), "JAN 1");
  });
});
