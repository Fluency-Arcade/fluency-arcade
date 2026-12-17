/**
 * Content check for the Spanish gap sentences: an object pronoun goes before
 * the conjugated verb or on the end of the infinitive, never between them
 * ("Quiero la ver", #937).
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

interface Gap {
  id: string;
  tests: string;
  sentence: string;
  retired?: boolean;
}

const gaps = JSON.parse(
  readFileSync(new URL("./gaps.json", import.meta.url), "utf8"),
) as Gap[];

describe("es-en object-pronoun gaps", () => {
  it("never put an infinitive right after the blank", () => {
    const pronounGaps = gaps.filter(
      (g) => g.tests === "grammar.object-pronoun" && g.retired !== true,
    );

    assert.ok(pronounGaps.length > 0);

    for (const g of pronounGaps) {
      const after = g.sentence.split("___")[1] ?? "";
      const next = after
        .replace(/[^\p{L}\s]/gu, "")
        .trim()
        .split(/\s+/u)[0];

      assert.doesNotMatch(next, /(?:ar|er|ir|ír)$/u, g.id);
    }
  });
});
