/**
 * Unit tests for the HUD labels screen readers hear in Typing race: a count
 * of 1 reads in the singular, any other in the plural.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { en, type InterfaceText } from "@fluency-arcade/core/i18n/en";
import { createTranslator } from "next-intl";

const messages: InterfaceText = en;
const t = createTranslator({ locale: "en", messages });

describe("HUD aria labels", () => {
  it("reads the time left as one second or many", () => {
    assert.equal(t("race.timeLeftAria", { n: 1 }), "Time left 1 second");
    assert.equal(t("race.timeLeftAria", { n: 2 }), "Time left 2 seconds");
  });

  it("reads the time survived as one second or many", () => {
    assert.equal(
      t("race.timeSurvivedAria", { n: 1 }),
      "Time survived 1 second",
    );
    assert.equal(
      t("race.timeSurvivedAria", { n: 85 }),
      "Time survived 85 seconds",
    );
  });

  it("reads the speed as one word per minute or many", () => {
    assert.equal(t("race.wpmAria", { n: 1 }), "1 word per minute");
    assert.equal(t("race.wpmAria", { n: 2 }), "2 words per minute");
  });
});
