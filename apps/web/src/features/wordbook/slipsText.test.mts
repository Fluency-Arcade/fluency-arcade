/**
 * Unit tests for ONE LETTER OFF's interface text (#1296): every interface
 * language's counts, row text and STUDY name read with their values in,
 * for one word and for many.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { de } from "@fluency-arcade/core/i18n/de";
import { en, type InterfaceText } from "@fluency-arcade/core/i18n/en";
import { es } from "@fluency-arcade/core/i18n/es";
import { fr } from "@fluency-arcade/core/i18n/fr";
import {
  INTERFACE_LANG_CODES,
  type InterfaceLang,
} from "@fluency-arcade/core/i18n/interfaceLangs";
import { ja } from "@fluency-arcade/core/i18n/ja";
import { ko } from "@fluency-arcade/core/i18n/ko";
import { pl } from "@fluency-arcade/core/i18n/pl";
import { zh } from "@fluency-arcade/core/i18n/zh";
import { createTranslator } from "next-intl";

/** A new interface language fails the type check here until its text is added. */
const TEXTS: Record<InterfaceLang, InterfaceText> = {
  en,
  es,
  fr,
  pl,
  de,
  ja,
  ko,
  zh,
};

const translators = INTERFACE_LANG_CODES.map((locale) => ({
  locale,
  t: createTranslator({
    locale,
    messages: TEXTS[locale],
    onError: (error) => {
      throw error;
    },
  }),
}));

/** No ICU syntax left unread. */
const whole = (text: string) => !/[{}#]/.test(text);

describe("ONE LETTER OFF's interface text", () => {
  for (const { locale, t } of translators) {
    it(`counts the slip words and their slips in ${locale}`, () => {
      for (const n of [1, 2, 5, 21, 100]) {
        for (const key of ["slipsWords", "slipsCount"] as const) {
          const text = t(`wordbook.focus.${key}`, { n });

          assert.ok(text.includes(String(n)), `${key} ${String(n)}: ${text}`);
          assert.ok(whole(text), text);
        }
      }
    });

    it(`reads the row as the right spelling and what was typed in ${locale}`, () => {
      const text = t("wordbook.focus.slipsRow", {
        word: "서다",
        typed: "소다",
      });

      assert.ok(text.indexOf("서다") < text.indexOf("소다"), text);
      assert.ok(text.includes("서다") && whole(text), text);
    });

    it(`names STUDY by the worst word, for one slip word and for many, in ${locale}`, () => {
      const one = t("wordbook.focus.slipsStudyAria", { n: 1, word: "서다" });
      const many = t("wordbook.focus.slipsStudyAria", { n: 7, word: "서다" });

      assert.ok(one.includes("서다") && whole(one), one);
      assert.ok(many.includes("서다") && many.includes("7"), many);
      assert.ok(whole(many), many);
    });

    it(`names the deck and its line in ${locale}`, () => {
      assert.ok(t("study.sets.slips").length > 0);
      assert.ok(t("study.board.lines.slips").length > 0);
      assert.equal(
        t("wordbook.focus.slipsTitle"),
        t("wordbook.focus.slipsTitle").toUpperCase(),
      );
    });
  }
});
