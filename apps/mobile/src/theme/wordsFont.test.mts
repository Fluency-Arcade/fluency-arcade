/**
 * Unit tests for the app's words font, `assets/fonts/FluencyWords-Regular.ttf`
 * (Jua joined with the website's fill font, #1330): it has every letter and
 * mark the Latin-script packs and interface languages use, so none is drawn
 * in the phone's own thin font, and Jua's line metrics, so no line moves.
 * After changing either font, run `scripts/joinWordsFont.py` again.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

const MOBILE = join(import.meta.dirname, "../..");
const CORE = join(MOBILE, "../../packages/core/src");
const font = readFileSync(
  join(MOBILE, "assets/fonts/FluencyWords-Regular.ttf"),
);

/** Where a table of the font file starts. */
function tableAt(tag: string): number {
  const tables = font.readUInt16BE(4);

  for (let i = 0; i < tables; i++) {
    const record = 12 + 16 * i;

    if (font.toString("ascii", record, record + 4) === tag) {
      return font.readUInt32BE(record + 8);
    }
  }

  return assert.fail(`the font has no ${tag} table`);
}

/** Every character the font's Unicode `cmap` (format 4, the Basic Multilingual Plane) gives a glyph. */
function fontChars(): Set<number> {
  const cmap = tableAt("cmap");
  const chars = new Set<number>();

  for (let i = 0; i < font.readUInt16BE(cmap + 2); i++) {
    const sub = cmap + font.readUInt32BE(cmap + 8 + 8 * i);

    if (font.readUInt16BE(sub) !== 4) {
      continue;
    }

    const segments = font.readUInt16BE(sub + 6) / 2;
    const ends = sub + 14;
    const starts = ends + 2 * segments + 2;
    const deltas = starts + 2 * segments;
    const offsets = deltas + 2 * segments;

    for (let s = 0; s < segments; s++) {
      const end = font.readUInt16BE(ends + 2 * s);
      const offset = font.readUInt16BE(offsets + 2 * s);

      for (let c = font.readUInt16BE(starts + 2 * s); c <= end; c++) {
        const glyph =
          offset === 0
            ? (c + font.readUInt16BE(deltas + 2 * s)) & 0xffff
            : font.readUInt16BE(
                offsets +
                  2 * s +
                  offset +
                  2 * (c - font.readUInt16BE(starts + 2 * s)),
              );

        if (glyph !== 0 && c !== 0xffff) {
          chars.add(c);
        }
      }
    }
  }

  return chars;
}

/** The languages written in Latin script: their packs and interface text must draw whole in the words font. */
const LATIN = ["en", "es", "fr", "pl", "de"];

/** The text of every pack between two Latin-script languages, and of those languages' interface text. */
function latinTexts(): { from: string; text: string }[] {
  const packs = readdirSync(join(CORE, "packs"), { withFileTypes: true })
    .filter(
      (d) =>
        d.isDirectory() && d.name.split("-").every((l) => LATIN.includes(l)),
    )
    .flatMap((d) =>
      readdirSync(join(CORE, "packs", d.name))
        .filter((f) => f.endsWith(".json"))
        .map((f) => join("packs", d.name, f)),
    );

  return [...packs, ...LATIN.map((l) => join("i18n", `${l}.ts`))].map(
    (from) => ({ from, text: readFileSync(join(CORE, from), "utf8") }),
  );
}

/**
 * Characters the Latin-script text holds that no words font draws: marks
 * that sit in pixel-font labels or stand for a picture (arrows, the play
 * mark), which the phone's own font draws as before.
 */
const NOT_LETTERS =
  /[\p{Extended_Pictographic}\p{So}\p{Sm}\p{Script=Hangul}\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;

describe("the words font", () => {
  const chars = fontChars();

  it("has Jua's letters and the fill font's", () => {
    for (const ch of "aZ9한글áéíóúüñ¿¡çœàèùâêîôûëïÿąćęłńóśźżäöüß„“”’–—…«»") {
      assert.ok(chars.has(ch.codePointAt(0) ?? 0), `no ${ch}`);
    }
  });

  it("has every letter and mark of the Latin-script packs and interface text", () => {
    for (const { from, text } of latinTexts()) {
      const missing = new Set<string>();

      // By code point: the font maps code points, and these texts hold no joined marks to keep whole.
      for (const ch of text) {
        if (
          ch > "~" &&
          !NOT_LETTERS.test(ch) &&
          !chars.has(ch.codePointAt(0) ?? 0)
        ) {
          missing.add(ch);
        }
      }

      assert.deepEqual([...missing], [], from);
    }
  });

  it("keeps Jua's line metrics, so no line changes height", () => {
    const hhea = tableAt("hhea");
    const head = tableAt("head");

    assert.deepEqual(
      [
        font.readUInt16BE(head + 18),
        font.readInt16BE(hhea + 4),
        font.readInt16BE(hhea + 6),
        font.readInt16BE(hhea + 8),
        font.readInt16BE(head + 38),
        font.readInt16BE(head + 42),
      ],
      // Units per em; ascent, descent and line gap; the lowest and highest point of its box.
      [1000, 800, -200, 250, -242, 867],
    );
  });
});
