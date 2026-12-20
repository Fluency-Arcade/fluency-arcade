/**
 * Unit tests for the language game pages (`/learn/korean/dance-off`): which
 * pages there are, their addresses, and Ticket office's sample prompts.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadPack } from "@fluency-arcade/core/packs/index";

import {
  learnGameFor,
  learnGameParams,
  learnGamePath,
  learnGamePaths,
  learnGames,
  ticketSamples,
} from "./learnGamePage.ts";
import { learnCourses } from "./learnPage.ts";

const pack = await loadPack("ko-en");

describe("learnGames", () => {
  it("is Wordbies and every ARCADE minigame the pack deals, in the ARCADE page's order", () => {
    assert.deepEqual(learnGames(pack), [
      "wordbies",
      "typing-race",
      "listening",
      "numbers",
    ]);
  });

  it("leaves out a game the pack can't deal", () => {
    const fewWords = { ...pack, words: pack.words.slice(0, 2) };

    assert.deepEqual(learnGames(fewWords), [
      "wordbies",
      "typing-race",
      "numbers",
    ]);
  });
});

describe("learnGamePath", () => {
  it("is the language page's path and the game's slug", () => {
    assert.equal(
      learnGamePath("Korean", "listening"),
      "/learn/korean/dance-off",
    );
    assert.equal(
      learnGamePath("Spanish", "typing-race"),
      "/learn/spanish/avalanche-run",
    );
  });
});

describe("learnGameParams and learnGamePaths", () => {
  it("give one page per pack and game it deals, for the build and the sitemap", async () => {
    const params = await learnGameParams();
    const paths = await learnGamePaths();

    assert.equal(params.length, learnCourses().length * 4);
    assert.deepEqual(params.slice(0, 4), [
      { language: "korean", game: "wordbies" },
      { language: "korean", game: "avalanche-run" },
      { language: "korean", game: "dance-off" },
      { language: "korean", game: "ticket-office" },
    ]);
    assert.deepEqual(
      paths,
      params.map((p) => `/learn/${p.language}/${p.game}`),
    );
  });
});

describe("learnGameFor", () => {
  it("finds the pack and the game a page's slugs name", async () => {
    const found = await learnGameFor("spanish", "ticket-office");

    assert.ok(found);
    assert.equal(found.pack.meta.id, "es-en");
    assert.equal(found.game, "numbers");
  });

  it("is null for an unknown language or game, or a game with no page", async () => {
    assert.equal(await learnGameFor("klingon", "dance-off"), null);
    assert.equal(await learnGameFor("korean", "nope"), null);
    assert.equal(await learnGameFor("korean", "word-strike"), null);
  });
});

describe("ticketSamples", () => {
  const samples = ticketSamples(pack);

  it("shows a few prompts as the traveller says them, in the pack's language, with the ticket's answer", () => {
    assert.equal(samples.length, 6);

    for (const s of samples) {
      assert.equal(s.prompt.lang, "ko");
      assert.ok(s.prompt.text.length > 0);
      assert.match(s.answer, /^[\d:/]+$/);
    }
  });

  it("is the same every time, so the page is stable between builds", () => {
    assert.deepEqual(ticketSamples(pack), samples);
  });

  it("gives each sample its own id", () => {
    assert.equal(new Set(samples.map((s) => s.id)).size, samples.length);
  });
});
