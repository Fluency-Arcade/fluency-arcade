/**
 * Unit tests for where a saved I SPEAK takes the player.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { opensLanguageStep } from "./playerLangSaved.ts";

describe("opensLanguageStep", () => {
  it("opens the step when the chosen course isn't for the new language", () => {
    assert.equal(
      opensLanguageStep({ packId: "ko-en", lang: "ko", focused: true }),
      true,
    );
  });

  it("stays when the chosen course is for the new language", () => {
    assert.equal(
      opensLanguageStep({ packId: "en-ko", lang: "ko", focused: true }),
      false,
    );
  });

  it("never moves a player who has left the screen while it saved", () => {
    assert.equal(
      opensLanguageStep({ packId: "ko-en", lang: "ko", focused: false }),
      false,
    );
  });
});
