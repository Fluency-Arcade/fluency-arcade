/**
 * Unit tests for the made-up words of a whole level check (#1320): from the
 * first level band to the last topic band of TOPICS YOU KNOW?, none shows
 * twice.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { LEVEL_CHECK } from "../../config/game.ts";
import { isRightAnswer } from "../../game/answer.ts";
import type { Round } from "../../game/types.ts";
import { loadMadeUp, loadPack } from "../../packs/index.ts";
import { levelCheck, type LevelCheckState } from "./levelCheck.ts";
import {
  FIRST_TOPIC_STATE,
  topicCheck,
  type TopicCheckState,
} from "./topicCheck.ts";

const pack = await loadPack("ko-en");
const madeUp = await loadMadeUp("ko-en");

const rightOption = (round: Round) =>
  (round.options ?? []).find((o) => isRightAnswer(pack, round, o)) ?? "";

describe("made-up words across a whole check (#1320)", () => {
  // As few as a pack may hold: just enough for every band of a check.
  const few = { pack, madeUp: madeUp.slice(0, LEVEL_CHECK.minMadeUp) };
  const madeUpOf = (tiles: { text: string; real: boolean }[]) =>
    tiles.filter((t) => !t.real).map((t) => t.text);

  /**
   * The made-up words each band shows in a check by `seed`: three level
   * bands with every real word tapped, the quick check answered right, then
   * TOPICS YOU KNOW? with three topics, from the level check's hand-over.
   */
  function wholeCheck(seed: string): string[][] {
    const shown: string[][] = [];
    let s: LevelCheckState = levelCheck(
      few,
      { step: "where" },
      { type: "begin", band: 1, seed },
    );

    while (s.step === "band") {
      shown.push(madeUpOf(s.tiles));
      s = levelCheck(
        few,
        { ...s, tapped: s.tiles.filter((t) => t.real).map((t) => t.id) },
        { type: "next" },
      );
    }

    while (s.step === "quick") {
      s = levelCheck(few, s, {
        type: "answer",
        option: rightOption(s.rounds[s.answered]),
      });
    }

    const topics = levelCheck(few, s, { type: "topics" });

    assert.equal(topics.step, "topics");

    const topicDeck = {
      ...few,
      madeUp: topics.madeUpLeft,
      difficulty: topics.difficulty,
    };
    let t = (["food", "travel", "home"] as const).reduce<TopicCheckState>(
      (state, topic) => topicCheck(topicDeck, state, { type: "pick", topic }),
      FIRST_TOPIC_STATE,
    );

    t = topicCheck(topicDeck, t, { type: "check", seed: `${seed}:topics` });

    while (t.step === "band") {
      shown.push(madeUpOf(t.tiles));
      t = topicCheck(topicDeck, t, { type: "next" });
    }

    return shown;
  }

  it("shows no made-up word on two bands, level or topic", () => {
    for (let i = 0; i < 100; i++) {
      const shown = wholeCheck(String(i));

      assert.equal(shown.length, 6);
      assert.equal(new Set(shown.flat()).size, LEVEL_CHECK.minMadeUp);
    }
  });

  it("shows other made-up words, or in another order, for another seed", () => {
    assert.notDeepEqual(wholeCheck("a"), wholeCheck("b"));
  });
});
