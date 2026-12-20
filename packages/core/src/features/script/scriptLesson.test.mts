/**
 * Unit tests for the script lesson's rules (#995): its groups, the syllable
 * each letter is said with, the drill's rounds and the lesson's steps.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadScriptLetters } from "../../packs/index.ts";
import {
  chartMark,
  drillRounds,
  FIRST_STEP,
  scriptGroups,
  scriptLesson,
  type ScriptLessonState,
  scriptProblems,
} from "./scriptLesson.ts";

const hangul = await loadScriptLetters("ko-en");
const hiragana = await loadScriptLetters("ja-en");

describe("scriptGroups", () => {
  it("splits Hangul into 8 groups of 5 letters in chart order", () => {
    const groups = scriptGroups(hangul);

    assert.equal(groups.length, 8);
    assert.deepEqual(
      groups.map((g) => g.length),
      [5, 5, 5, 5, 5, 5, 5, 5],
    );
    assert.deepEqual(
      groups[0]?.map((l) => l.letter),
      ["ㅏ", "ㅓ", "ㅗ", "ㅜ", "ㅡ"],
    );
    assert.deepEqual(
      groups[1]?.map((l) => l.letter),
      ["ㅣ", "ㅐ", "ㅔ", "ㄱ", "ㄴ"],
    );
  });
});

describe("hiragana", () => {
  const groups = scriptGroups(hiragana);

  it("has the 46 kana in chart order, a group per row: 10 groups", () => {
    assert.equal(
      hiragana.map((l) => l.letter).join(""),
      "あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん",
    );
    assert.deepEqual(
      groups.map((g) => g.map((l) => l.letter).join("")),
      [
        "あいうえお",
        "かきくけこ",
        "さしすせそ",
        "たちつてと",
        "なにぬねの",
        "はひふへほ",
        "まみむめも",
        "やゆよ",
        "らりるれろ",
        "わをん",
      ],
    );
  });

  it("romanises in Hepburn and says each kana as itself", () => {
    const sound = (kana: string) =>
      hiragana.find((l) => l.letter === kana)?.sound;

    assert.deepEqual(["し", "ち", "つ", "ふ", "を", "ん"].map(sound), [
      "shi",
      "chi",
      "tsu",
      "fu",
      "o",
      "n",
    ]);

    for (const l of hiragana) {
      assert.equal(l.say, l.letter);
    }
  });

  it("has nothing for the pack check to find", () => {
    assert.deepEqual(scriptProblems(hiragana), []);
  });
});

describe("Hangul's spoken syllables", () => {
  // Decomposed, a syllable is its leading consonant, vowel and any final.
  // Code points, not graphemes: NFD splits a syllable into its jamo on purpose.
  const parts = (syllable: string) => Array.from(syllable.normalize("NFD"));
  const SILENT_LEAD = "\u110B";
  const A = "\u1161";

  it("says a vowel after the silent ㅇ (ㅏ says 아)", () => {
    const vowels = hangul.filter((l) => /[\u314F-\u3163]/u.test(l.letter));

    assert.equal(vowels.length, 21);

    for (const l of vowels) {
      const [lead, vowel, ...rest] = parts(l.say);

      assert.equal(lead, SILENT_LEAD, l.letter);
      assert.equal(vowel, l.letter.normalize("NFKD"), l.letter);
      assert.deepEqual(rest, [], l.letter);
    }
  });

  it("says a consonant before ㅏ (ㄱ says 가), and ㅇ as its final ng (앙)", () => {
    const consonants = hangul.filter((l) => /[\u3131-\u314E]/u.test(l.letter));

    assert.equal(consonants.length, 19);

    for (const l of consonants) {
      const [lead, vowel, ...rest] = parts(l.say);

      assert.equal(vowel, A, l.letter);

      if (l.letter === "ㅇ") {
        assert.equal(lead, SILENT_LEAD);
        assert.deepEqual(rest, ["\u11BC"]);
      } else {
        assert.equal(
          lead.normalize("NFKC"),
          l.letter.normalize("NFKC"),
          l.letter,
        );
        assert.deepEqual(rest, [], l.letter);
      }
    }
  });
});

describe("scriptProblems", () => {
  const letter = (letter: string, sound: string, group: number) => ({
    letter,
    sound,
    say: letter,
    group,
  });
  const firstGroup = [
    letter("a", "a", 1),
    letter("b", "b", 1),
    letter("c", "c", 1),
    letter("d", "d", 1),
  ];

  it("finds nothing wrong with Hangul", () => {
    assert.deepEqual(scriptProblems(hangul), []);
  });

  it("names a letter listed twice, but lets two letters share a sound (お and を are both o)", () => {
    assert.deepEqual(
      scriptProblems([...firstGroup, letter("a", "x", 2), letter("y", "b", 2)]),
      ['script.json "a": letter listed twice'],
    );
  });

  it("names groups out of order or skipped", () => {
    assert.deepEqual(
      scriptProblems([...firstGroup, letter("e", "e", 3), letter("f", "f", 2)]),
      [
        'script.json "e": group 3 after group 1',
        'script.json "f": group 2 after group 3',
      ],
    );
  });

  it("names a group too big for its drill to ask every letter", () => {
    const nine = "abcdefghi".split("").map((l) => letter(l, l, 1));

    assert.deepEqual(scriptProblems(nine), [
      "script.json: group 1 has 9 letters, at most 8 fit its drill",
    ]);
  });

  it("needs four sounds in the first group, so its drill has four answers", () => {
    assert.deepEqual(scriptProblems(firstGroup.slice(0, 3)), [
      "script.json: group 1 has 3 sounds, at least 4 needed",
    ]);
    assert.deepEqual(
      scriptProblems([...firstGroup.slice(0, 3), letter("e", "a", 1)]),
      ["script.json: group 1 has 3 sounds, at least 4 needed"],
    );
  });
});

describe("drillRounds", () => {
  const groups = scriptGroups(hangul);
  const seeds = Array.from({ length: 40 }, (_, i) => `seed ${String(i)}`);

  it("asks 8 rounds, each of the group's letters at least once, never one twice running", () => {
    for (const seed of seeds) {
      const rounds = drillRounds(groups, 2, seed);
      const asked = rounds.map((r) => r.letter.letter);

      assert.equal(rounds.length, 8);
      assert.deepEqual(
        new Set(asked),
        new Set(["ㄷ", "ㄹ", "ㅁ", "ㅂ", "ㅅ"]),
        seed,
      );
      asked.forEach((letter, i) => assert.notEqual(letter, asked[i - 1], seed));
    }
  });

  it("gives four different sounds, the letter's among them, the rest from this and earlier groups", () => {
    const earlier = new Set(
      groups
        .slice(0, 3)
        .flat()
        .map((l) => l.sound),
    );

    for (const seed of seeds) {
      for (const round of drillRounds(groups, 2, seed)) {
        assert.equal(new Set(round.options).size, 4, seed);
        assert.ok(round.options.includes(round.letter.sound), seed);
        assert.ok(
          round.options.every((o) => earlier.has(o)),
          seed,
        );
      }
    }
  });

  it("finds three wrong answers in the first group alone", () => {
    for (const round of drillRounds(groups, 0, "first")) {
      assert.equal(new Set(round.options).size, 4);
    }
  });

  // Other scripts' charts won't split evenly: a last group of 1 (46 kana in fives), or groups up to the drill's length.
  for (const size of [1, 2, 3, 4, 8]) {
    it(`deals 8 rounds to a group of ${String(size)}, each letter at least once, one twice running only when it is alone`, () => {
      const letter = (n: number, group: number) => ({
        letter: `L${String(group)}-${String(n)}`,
        sound: `s${String(group)}-${String(n)}`,
        say: "x",
        group,
      });
      const odd = [
        [1, 2, 3, 4, 5].map((n) => letter(n, 1)),
        Array.from({ length: size }, (_, n) => letter(n, 2)),
      ];

      for (const seed of seeds) {
        const asked = drillRounds(odd, 1, seed).map((r) => r.letter.letter);

        assert.equal(asked.length, 8, seed);
        assert.equal(new Set(asked).size, size, seed);

        if (size > 1) {
          asked.forEach((l, i) => assert.notEqual(l, asked[i - 1], seed));
        }
      }
    });
  }

  it("never offers a sound twice when two letters share it (お and を)", () => {
    const kana = [
      ["お", "a", "b", "c", "を"].map((letter, i) => ({
        letter,
        sound: i === 4 ? "o" : letter.replace("お", "o"),
        say: letter,
        group: 1,
      })),
    ];

    for (const seed of seeds) {
      for (const round of drillRounds(kana, 0, seed)) {
        assert.equal(new Set(round.options).size, 4, seed);
      }
    }
  });

  it("deals the same rounds from the same seed", () => {
    assert.deepEqual(drillRounds(groups, 4, "x"), drillRounds(groups, 4, "x"));
  });
});

describe("scriptLesson", () => {
  const groups = scriptGroups(hangul);
  const step = (
    state: ScriptLessonState,
    ...actions: Parameters<typeof scriptLesson>[2][]
  ) => actions.reduce((s, a) => scriptLesson(groups, s, a), state);
  const drill = step(FIRST_STEP, { type: "practise", seed: "s" });

  /** Answers every round of the drill shown right, moving on after each. */
  const finishGroup = (state: ScriptLessonState) => {
    let s = state;

    while (s.step === "drill") {
      const round = s.rounds.at(s.round);

      s = step(
        s,
        { type: "answer", sound: round?.letter.sound ?? "" },
        { type: "next" },
      );
    }

    return s;
  };

  it("opens on group 1's MEET", () => {
    assert.deepEqual(FIRST_STEP, { step: "meet", group: 0 });
  });

  it("PRACTISE deals the group's drill from the seed", () => {
    assert.deepEqual(drill, {
      step: "drill",
      group: 0,
      rounds: drillRounds(groups, 0, "s"),
      round: 0,
      picks: [],
    });
  });

  it("keeps the first pick of a round and moves on only after one", () => {
    assert.equal(step(drill, { type: "next" }), drill);

    const picked = step(drill, { type: "answer", sound: "x" });

    assert.deepEqual(step(picked, { type: "answer", sound: "y" }), picked);
    assert.deepEqual(picked, { ...drill, picks: ["x"] });
    assert.deepEqual(step(picked, { type: "next" }), {
      ...drill,
      picks: ["x"],
      round: 1,
    });
  });

  it("opens the next group's MEET after the 8th round, and HANGUL DONE after the last group", () => {
    assert.deepEqual(finishGroup(drill), { step: "meet", group: 1 });

    let s: ScriptLessonState = FIRST_STEP;

    for (let g = 0; g < 8; g++) {
      s = finishGroup(step(s, { type: "practise", seed: String(g) }));
    }

    assert.deepEqual(s, { step: "done" });
  });

  it("AGAIN goes back to group 1's MEET", () => {
    assert.deepEqual(step({ step: "done" }, { type: "again" }), FIRST_STEP);
  });
});

describe("chartMark", () => {
  it("marks earlier groups done, this one now and later ones later", () => {
    const meet = { step: "meet", group: 2 } as const;

    assert.equal(chartMark(meet, 1), "done");
    assert.equal(chartMark(meet, 3), "now");
    assert.equal(chartMark(meet, 4), "later");
  });

  it("marks every letter done once the lesson is", () => {
    assert.equal(chartMark({ step: "done" }, 8), "done");
  });
});
