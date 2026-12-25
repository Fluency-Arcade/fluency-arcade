/**
 * Unit tests for joining a shared course with a translation layer (#402):
 * the pack shapes games read, and the check that the layer translates it all.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { joinContent, joinScenes, joinShell, layerProblems } from "./course.ts";
import type { Course, CourseScene } from "./types.ts";

const course: Pick<Course, "words" | "phrases" | "grammar" | "gaps"> = {
  words: [
    { id: "water", kind: "word", wordType: "noun", target: "water", tier: 1 },
    {
      id: "old",
      kind: "word",
      wordType: "noun",
      target: "old",
      tier: 2,
      retired: true,
    },
  ],
  phrases: [{ id: "hi", kind: "phrase", target: "Hi!", tier: 1 }],
  grammar: [
    {
      id: "grammar.past",
      kind: "grammar",
      target: "-ed",
      tier: 2,
      group: "verb-forms",
    },
  ],
  gaps: [
    {
      id: "gap.water",
      kind: "gap",
      tests: "water",
      sentence: "I drink ___.",
      answer: "water",
      options: ["water", "stone", "music"],
    },
  ],
};

const layer = {
  words: { water: ["물"] },
  phrases: { hi: ["안녕!"] },
  grammar: { "grammar.past": "과거형" },
  gaps: { "gap.water": "나는 물을 마셔요." },
};

describe("joinContent", () => {
  it("gives each shared entry its layer's base-language side", () => {
    assert.deepEqual(joinContent(course, layer), {
      words: [
        {
          id: "water",
          kind: "word",
          wordType: "noun",
          target: "water",
          base: ["물"],
          tier: 1,
        },
      ],
      phrases: [
        { id: "hi", kind: "phrase", target: "Hi!", base: ["안녕!"], tier: 1 },
      ],
      grammar: [
        {
          id: "grammar.past",
          kind: "grammar",
          target: "-ed",
          base: "과거형",
          tier: 2,
          group: "verb-forms",
        },
      ],
      gaps: [
        {
          id: "gap.water",
          kind: "gap",
          tests: "water",
          sentence: "I drink ___.",
          translation: "나는 물을 마셔요.",
          answer: "water",
          options: ["water", "stone", "music"],
        },
      ],
    });
  });
});

const scene: CourseScene = {
  id: "cafe",
  target: "At the café",
  icon: "cup",
  lines: [
    {
      speaker: "you",
      target: "A coffee, please.",
      items: [],
      breakdown: [
        { text: "a coffee" },
        { text: "please", grammar: "grammar.past" },
      ],
    },
  ],
};

const sceneLayer = {
  cafe: {
    name: "카페에서",
    lines: [
      {
        base: "커피 한 잔 주세요.",
        breakdown: [
          { base: "커피 한 잔" },
          { base: "주세요", note: "부탁할 때" },
        ],
      },
    ],
  },
};

describe("joinScenes", () => {
  it("gives each scene its name, and each line and breakdown part its meaning, in order", () => {
    assert.deepEqual(joinScenes([scene], sceneLayer), [
      {
        id: "cafe",
        name: "카페에서",
        target: "At the café",
        icon: "cup",
        lines: [
          {
            speaker: "you",
            target: "A coffee, please.",
            base: "커피 한 잔 주세요.",
            items: [],
            breakdown: [
              { text: "a coffee", base: "커피 한 잔" },
              {
                text: "please",
                grammar: "grammar.past",
                base: "주세요",
                note: "부탁할 때",
              },
            ],
          },
        ],
      },
    ]);
  });
});

describe("joinContent with a retired entry", () => {
  it("keeps a retired entry the layer translates, so its history still shows", () => {
    const words = joinContent(course, {
      ...layer,
      words: { ...layer.words, old: ["늙은"] },
    }).words;

    assert.deepEqual(words.at(-1), {
      id: "old",
      kind: "word",
      wordType: "noun",
      target: "old",
      base: ["늙은"],
      tier: 2,
      retired: true,
    });
  });
});

describe("layerProblems", () => {
  const full = { ...layer, scenes: sceneLayer };

  it("finds nothing in a layer that translates every entry, a retired one left out", () => {
    assert.deepEqual(layerProblems({ ...course, scenes: [scene] }, full), []);
  });

  it("names an entry the layer doesn't translate", () => {
    assert.deepEqual(
      layerProblems({ ...course, scenes: [scene] }, { ...full, words: {} }),
      ['words.json: no translation for "water"'],
    );
  });

  it("names an id the shared course doesn't have", () => {
    assert.deepEqual(
      layerProblems(
        { ...course, scenes: [scene] },
        { ...full, gaps: { ...full.gaps, "gap.gone": "없어요." } },
      ),
      ['gaps.json: "gap.gone" is not in the shared course'],
    );
  });

  it("names a scene, a line or a breakdown part left untranslated", () => {
    const cafe = sceneLayer.cafe;
    const [line] = cafe.lines;
    const problems = (scenes: object) =>
      layerProblems({ ...course, scenes: [scene] }, {
        ...full,
        scenes,
      } as typeof full);

    assert.deepEqual(problems({}), ['scenes.json: no translation for "cafe"']);
    assert.deepEqual(problems({ cafe: { ...cafe, lines: [] } }), [
      "scenes.json cafe: lines translated: 0 of 1",
    ]);
    assert.deepEqual(
      problems({
        cafe: { ...cafe, lines: [{ ...line, breakdown: [line.breakdown[0]] }] },
      }),
      ["scenes.json cafe line 1: breakdown parts translated: 1 of 2"],
    );
  });
});

describe("joinShell", () => {
  const target = {
    name: "English",
    nativeName: "English",
    code: "en",
    dir: "ltr",
    script: "latin",
  } as const;
  const base = {
    name: "Polish",
    nativeName: "polski",
    code: "pl",
    dir: "ltr",
    script: "latin",
  } as const;
  const flag = [{ fill: "#FFFFFF", rects: [[0, 0, 24, 16]] }] as [
    { fill: string; rects: [number, number, number, number][] },
  ];
  const feedback = { correct: "Dobrze!" };

  it("makes the pack's meta from both, the target named in the base language, with the layer's feedback", () => {
    const shell = joinShell(
      {
        meta: { target, flag, numbers: { plus: "plus", minus: "minus" } },
        matching: {},
      },
      {
        meta: {
          id: "en-pl",
          base,
          fonts: { system: ["Arial"] },
          targetName: "angielski",
        },
        feedback,
      },
    );

    assert.deepEqual(shell, {
      meta: {
        id: "en-pl",
        target: { ...target, name: "angielski" },
        base,
        flag,
        numbers: { plus: "plus", minus: "minus" },
        fonts: { system: ["Arial"] },
      },
      feedback,
      matching: {},
    });
  });

  it("joins the layer's matching over the course's, language by language", () => {
    const { matching } = joinShell(
      {
        meta: { target, flag },
        matching: {
          caseInsensitive: true,
          ignoreLeadingWords: { en: ["a", "the"] },
        },
      },
      {
        meta: { id: "en-pl", base, targetName: "angielski" },
        feedback,
        matching: {
          ignoreDiacritics: true,
          foldLetters: { pl: { ł: "l" } },
          ignoreLeadingWords: { pl: ["się"] },
        },
      },
    );

    assert.deepEqual(matching, {
      caseInsensitive: true,
      ignoreDiacritics: true,
      foldLetters: { pl: { ł: "l" } },
      ignoreLeadingWords: { en: ["a", "the"], pl: ["się"] },
    });
  });
});
