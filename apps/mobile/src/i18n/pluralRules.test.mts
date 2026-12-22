/**
 * Unit tests for the plural rules the app gives Hermes's missing
 * `Intl.PluralRules`: each interface language's own, as Node's built-in
 * rules (full ICU) have them.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { INTERFACE_LANG_CODES } from "@fluency-arcade/core/i18n/interfaceLangs";

const Native = Intl.PluralRules;

await import("@formatjs/intl-pluralrules/polyfill-force.js");

const { PLURAL_RULES } = await import("./pluralRules.ts");

describe("PLURAL_RULES", () => {
  it("holds the rules of every interface language", () => {
    assert.deepEqual(
      Object.keys(PLURAL_RULES).sort(),
      [...INTERFACE_LANG_CODES].sort(),
    );
  });

  it("gives every interface language its own plural rules", () => {
    assert.notEqual(Intl.PluralRules, Native);

    for (const lang of INTERFACE_LANG_CODES) {
      const polyfill = new Intl.PluralRules(lang);
      const native = new Native(lang);

      for (let n = 0; n <= 112; n++) {
        assert.equal(polyfill.select(n), native.select(n), `${lang} ${n}`);
      }
    }
  });
});
