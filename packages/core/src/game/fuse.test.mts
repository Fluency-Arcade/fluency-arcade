/**
 * Unit tests for the fuse rules: each minigame's own start, solo's speed-up
 * per stage, and the floors none of them go below.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  boardFuseMs,
  FUSE,
  fuseForStage,
  MATCH,
  RULES,
} from "../config/game.ts";
import { duelReducer, type DuelState, initialDuel } from "./duel.ts";
import {
  MINIGAME_PROMPT_KINDS,
  type MinigameId,
  type RoundMinigameId,
} from "./minigames/shared/ids.ts";
import type { Round } from "./types.ts";

/** Every minigame dealt in rounds; Typing race runs one clock instead of a fuse. */
const GAMES = (Object.keys(MINIGAME_PROMPT_KINDS) as MinigameId[]).filter(
  (game): game is RoundMinigameId => game !== "typing-race",
);

describe("the fuse table", () => {
  it("gives every minigame a start and a floor", () => {
    for (const game of GAMES) {
      const { soloStartMs, floorMs } = FUSE[game];

      assert.ok(floorMs > 0, game);
      assert.ok(soloStartMs > floorMs, game);
    }
  });

  it("fits each game's time to answer: Sentence building longest, Word Strike shorter than Listening", () => {
    const start = (game: RoundMinigameId) => FUSE[game].soloStartMs;

    for (const game of GAMES) {
      assert.ok(start("sentence-building") >= start(game), game);
    }

    assert.ok(start("word-strike") < start("listening"));
  });
});

describe("a solo duel's fuse", () => {
  it("starts at the game's own start", () => {
    for (const game of GAMES) {
      assert.equal(fuseForStage(game, 1), FUSE[game].soloStartMs, game);
    }
  });

  it("shortens by one step each stage, from that game's start", () => {
    for (const game of GAMES) {
      assert.equal(
        fuseForStage(game, 2),
        FUSE[game].soloStartMs - RULES.fuseStepMs,
        game,
      );
    }
  });

  it("never goes below the game's floor", () => {
    for (const game of GAMES) {
      assert.equal(fuseForStage(game, 99), FUSE[game].floorMs, game);
    }
  });
});

describe("a Matching pairs board's fuse", () => {
  it("is worked out from its pairs and Matching pairs' own round time", () => {
    assert.equal(
      boardFuseMs(fuseForStage("matching-pairs", 1), MATCH.pairsPerBoard),
      FUSE["matching-pairs"].soloStartMs *
        MATCH.pairsPerBoard *
        MATCH.fuseShare,
    );
  });
});

const lang = { lang: "xx", dir: "ltr" as const };
const word: Round = {
  itemId: "w",
  promptId: "w",
  tier: 1,
  promptKind: "toTarget",
  prompt: { ...lang, text: "w" },
  accepted: ["w!"],
  reveal: { ...lang, text: "w!" },
  answerLang: { code: "xx", dir: "ltr", name: "Test", script: "latin" },
};

const right = (state: DuelState) =>
  duelReducer(state, {
    type: "resolve",
    loser: "rival",
    reason: "correct",
    at: 1,
  });

describe("the duel's fuse", () => {
  it("starts a solo duel at its game's start, and shortens from it when a stage clears", () => {
    const countdown = duelReducer(
      initialDuel(word, { minigame: "sentence-building" }),
      { type: "countdown" },
    );
    let state = duelReducer(countdown, { type: "start", round: word, at: 0 });

    assert.equal(state.fuseMs, fuseForStage("sentence-building", 1));

    for (let i = 0; i < RULES.startHearts; i++) {
      state = right(state);
      state = duelReducer(state, { type: "next", round: word, at: 2 + i });
    }

    assert.equal(state.stage, 2);
    assert.equal(state.fuseMs, fuseForStage("sentence-building", 2));
  });
});
