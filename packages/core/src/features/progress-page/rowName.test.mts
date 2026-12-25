/**
 * Unit tests for how the Progress page names a breakdown row (#605, #1055),
 * in the web's table and the mobile app's alike.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { langText } from "../../game/types.ts";
import { getPackShell } from "../../packs/index.ts";
import { grammarRowName, rowName } from "./rowName.ts";

/** A translator that shows the key, capitalised so a test reads the case, and its values. */
const t = (key: string, values?: Record<string, string>) => {
  const text = key.charAt(0).toUpperCase() + key.slice(1);

  return values
    ? `${text}(${Object.entries(values)
        .map(([k, v]) => `${k}=${v}`)
        .join(",")})`
    : text;
};

const ko = getPackShell("ko-en");

describe("rowName", () => {
  it("names a game in capitals, in its captions by its name", () => {
    assert.deepEqual(rowName({ by: "game", key: "word-strike" }, ko, t), {
      name: "MODES.WORD-STRIKE",
      spoken: "Modes.word-strike",
      where: "ProgressPage.breakdown.inGame(name=Modes.word-strike)",
    });
  });

  it("names a difficulty as it is, its items in lower case in captions", () => {
    assert.deepEqual(rowName({ by: "difficulty", key: "hard" }, ko, t), {
      name: "Difficulty.names.hard",
      spoken: "Difficulty.names.hard",
      where: "ProgressPage.breakdown.inDifficulty(name=difficulty.names.hard)",
    });
  });

  it("names a way of asking by its languages, as prompts in captions", () => {
    assert.deepEqual(rowName({ by: "prompt", key: "toBase" }, ko, t), {
      name: "PRACTICE.DIRECTIONWAY(FROM=KOREAN,TO=ENGLISH)",
      spoken: "Practice.directionWay(from=Korean,to=English)",
      where:
        "ProgressPage.breakdown.inPrompt(name=Practice.directionWay(from=Korean,to=English))",
    });
  });

  it("names gap sentences and matching pairs as games in captions", () => {
    assert.equal(
      rowName({ by: "prompt", key: "gap" }, ko, t).where,
      "ProgressPage.breakdown.inGame(name=wordbook.focus.kinds.gap)",
    );
    assert.equal(
      rowName({ by: "prompt", key: "matching" }, ko, t).where,
      "ProgressPage.breakdown.inGame(name=wordbook.focus.kinds.matching)",
    );
  });

  it("names a topic as it is, in lower case when read out", () => {
    assert.deepEqual(rowName({ by: "topic", key: "food" }, ko, t), {
      name: "Topics.names.food",
      spoken: "topics.names.food",
      where: "ProgressPage.breakdown.inTopic(name=topics.names.food)",
    });
  });

  it("names a skill in capitals, as it is when read out and in its captions", () => {
    assert.deepEqual(rowName({ by: "skill", key: "noun-forms" }, ko, t), {
      name: "PROGRESSPAGE.BREAKDOWN.SKILLS.NOUN-FORMS",
      spoken: "ProgressPage.breakdown.skills.noun-forms",
      where:
        "ProgressPage.breakdown.forSkill(name=ProgressPage.breakdown.skills.noun-forms)",
    });
  });
});

describe("grammarRowName", () => {
  const point = { target: "은/는", base: "topic particle" };

  it("shows the form and the meaning in capitals, each in its own language", () => {
    const { form, meaning } = grammarRowName(point, ko, t);

    assert.deepEqual(form, langText(ko.meta.target, "은/는"));
    assert.deepEqual(meaning, langText(ko.meta.base, "TOPIC PARTICLE"));
  });

  it("says the meaning first, capitalised, and names the form in captions", () => {
    const { spoken, where } = grammarRowName(point, ko, t);

    assert.equal(spoken, "Topic particle 은/는");
    assert.equal(where, "ProgressPage.breakdown.forGrammar(name=은/는)");
  });
});
