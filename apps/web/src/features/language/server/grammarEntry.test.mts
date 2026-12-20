/**
 * Unit tests for the check behind a Learn page grammar point's press
 * (#1031): a known pack and a grammar point it offers, or nothing.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { grammarEntry } from "./grammarEntry.ts";

describe("grammarEntry", () => {
  it("opens Avalanche run on the pack's grammar point", async () => {
    assert.deepEqual(await grammarEntry("ko-en", "grammar.subject-particle"), {
      packId: "ko-en",
      href: "/arcade/avalanche-run?grammar=grammar.subject-particle",
    });
  });

  it("rejects an unknown pack", async () => {
    await assert.rejects(grammarEntry("xx-en", "grammar.subject-particle"));
    await assert.rejects(grammarEntry(7, "grammar.subject-particle"));
  });

  it("rejects a grammar id the pack doesn't offer", async () => {
    await assert.rejects(grammarEntry("ko-en", "grammar.nothing"));
    await assert.rejects(grammarEntry("es-en", "grammar.subject-particle"));
    await assert.rejects(grammarEntry("ko-en", null));
  });
});
