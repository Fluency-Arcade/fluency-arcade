/**
 * Unit tests for how the registry loads a pack's words, gaps and grammar.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { describe, it } from "node:test";

import {
  askablePhrases,
  coursesFor,
  findItem,
  getPackShell,
  hasScriptTones,
  itemTier,
  listPacks,
  loadedPack,
  loadPack,
  loadScriptTones,
  onPackLoaded,
  packItems,
} from "./index.ts";
import type { LanguagePack } from "./types.ts";

describe("loadPack", () => {
  it("shares one fetch per pack, and announces its arrival once", async () => {
    assert.equal(loadedPack("fr-en"), null);
    let announced = 0;
    const off = onPackLoaded(() => announced++);
    const [a, b] = [loadPack("fr-en"), loadPack("fr-en")];

    assert.equal(a, b, "same promise");
    const pack = await a;

    assert.equal(await b, pack);
    off();
    assert.equal(announced, 1);
    assert.equal(loadedPack("fr-en"), pack);
    assert.deepEqual(pack.meta, getPackShell("fr-en").meta);
    assert.ok(pack.words.length > 0 && pack.gaps.length > 0);
  });

  it("loads grammar points with the words, not in the shell every screen bundles", async () => {
    assert.ok(!("grammar" in getPackShell("es-en")));
    assert.ok((await loadPack("es-en")).grammar.length > 0);
  });

  it("throws for an unknown pack", () => {
    assert.throws(() => loadPack("xx-yy"), /Unknown language pack/);
  });
});

describe("listPacks", () => {
  it("lists every course, English for Korean speakers with its content", async () => {
    assert.ok(listPacks().some((p) => p.id === "en-ko"));
    assert.equal(getPackShell("en-ko").meta.base.code, "ko");
    assert.ok((await loadPack("en-ko")).words.length >= 600);
  });
});

describe("a course from the shared English course and a layer (#402)", () => {
  /** A digest of the content, its keys sorted, so two packs can be compared whole. */
  const digest = (content: object) =>
    createHash("sha256")
      .update(
        JSON.stringify(content, (_key, value: unknown) =>
          value && typeof value === "object" && !Array.isArray(value)
            ? Object.fromEntries(
                Object.entries(value).sort(([a], [b]) => (a < b ? -1 : 1)),
              )
            : value,
        ),
      )
      .digest("hex");

  it("loads English for Korean speakers exactly as its hand-written pack had it", async () => {
    const { words, gaps, grammar, phrases } = await loadPack("en-ko");

    assert.equal(words.length, 1167);
    assert.equal(gaps.length, 254);
    // The hand-written pack's words, gaps, grammar and phrases before the move; a content change updates it.
    assert.equal(
      digest({ words, gaps, grammar, phrases }),
      "d70b30317f9c82de5228e53c25360252ff5ba42594e9114a0d58f44bbf948529",
    );
    assert.deepEqual(findItem(await loadPack("en-ko"), "time.시간-때"), {
      id: "time.시간-때",
      kind: "word",
      target: "time (clock)",
      base: ["시간 (때)", "시간"],
      tier: 1,
    });
  });

  it("takes English from the shared course and Korean from the layer", () => {
    const { meta, feedback, matching } = getPackShell("en-ko");

    assert.equal(meta.id, "en-ko");
    assert.equal(meta.target.code, "en");
    assert.equal(meta.base.code, "ko");
    assert.ok(meta.flag.length > 0);
    assert.equal(feedback.correct, "Nice!");
    assert.deepEqual(matching.ignoreLeadingWords, { en: ["a", "an", "the"] });
  });
});

describe("phrases", () => {
  const phrase = (id: string, retired?: true) => ({
    id,
    kind: "phrase" as const,
    target: `${id}.`,
    base: [`${id} meaning`],
    tier: 2 as const,
    ...(retired && { retired }),
  });
  const pack = {
    words: [{ id: "w", kind: "word", target: "w", base: ["w"], tier: 1 }],
    grammar: [{ id: "g", kind: "grammar", target: "g", base: "g", tier: 1 }],
    phrases: [phrase("p"), phrase("old", true)],
    gaps: [],
  } as unknown as LanguagePack;

  it("are items: listed with words and grammar, found by id and tier, retired ones too", () => {
    assert.deepEqual(
      packItems(pack).map((i) => i.id),
      ["w", "g", "p", "old"],
    );
    assert.equal(findItem(pack, "old")?.kind, "phrase");
    assert.equal(itemTier(pack, "p"), 2);
  });

  it("are asked only while not retired", () => {
    assert.deepEqual(
      askablePhrases(pack).map((p) => p.id),
      ["p"],
    );
  });
});

describe("coursesFor", () => {
  it("lists the courses learned from a player language, in registry order", () => {
    assert.deepEqual(
      coursesFor("en").map((p) => p.id),
      ["ko-en", "es-en", "fr-en", "pl-en", "ja-en", "zh-en"],
    );
    assert.deepEqual(
      coursesFor("ko").map((p) => p.id),
      ["en-ko"],
    );
    assert.deepEqual(
      coursesFor("es").map((p) => p.id),
      ["en-es"],
    );
    assert.deepEqual(
      coursesFor("fr").map((p) => p.id),
      ["en-fr"],
    );
  });
});

describe("hasScriptTones", () => {
  it("is true only for a pack whose script lesson teaches tones first", async () => {
    for (const { id } of listPacks()) {
      assert.equal(
        hasScriptTones(id),
        (await loadScriptTones(id)).tones.length > 0,
        id,
      );
    }

    assert.equal(hasScriptTones("zh-en"), true);
    assert.equal(hasScriptTones("ko-en"), false);
  });
});
