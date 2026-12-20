/**
 * Unit tests for the player language.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { playerLang } from "./interfaceLangs.ts";

describe("playerLang", () => {
  it("is the language saved on the account, whatever the browser says", () => {
    assert.equal(playerLang("ko", "en-GB,en;q=0.9"), "ko");
    assert.equal(playerLang("en", "ko-KR"), "en");
  });

  it("without a saved one, is the browser's highest-ranked language that has interface text", () => {
    assert.equal(playerLang(null, "ko-KR,ko;q=0.9,en-US;q=0.8"), "ko");
    assert.equal(playerLang(null, "fr-FR,fr;q=0.9,ko;q=0.5,en;q=0.4"), "ko");
    assert.equal(playerLang(null, "en;q=0.5,KO;q=0.8"), "ko");
    assert.equal(playerLang(null, "en-US,ko;q=0.9"), "en");
  });

  it("leaves out a language the browser refuses (q=0)", () => {
    assert.equal(playerLang(null, "ko;q=0,en;q=0.1"), "en");
  });

  it("is English for no header, an unknown language or a saved value that isn't one", () => {
    assert.equal(playerLang(null, null), "en");
    assert.equal(playerLang(null, ""), "en");
    assert.equal(playerLang(null, "fr-FR,de;q=0.8,*;q=0.5"), "en");
    assert.equal(playerLang("xx", "ko"), "ko");
  });
});
