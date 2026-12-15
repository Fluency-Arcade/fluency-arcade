import type { Page } from "@playwright/test";

/**
 * Korean typed with the Mac's Korean 2-Set input method in Chromium, replayed
 * through Chromium's own input method handling (the DevTools IME commands),
 * as the calls that input method makes (recorded on a Mac in Chromium, #843):
 *
 * - Each key that changes the syllable being composed marks the new syllable
 *   (compositionupdate, then input).
 * - A key that starts the next syllable marks the syllable once more (losing a
 *   final consonant the next syllable takes), commits it (compositionend) and
 *   marks the next one (compositionstart, compositionupdate, input).
 * - Space while composing joins the syllable and is committed with it: "국 ".
 */

/** One call of the input method: the syllable it marks as being composed, or the text it commits. */
export type ImeCall = { mark: string } | { commit: string };

const FIRST = 0xac00;
const CHO = Array.from("ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ");
const JONG = [
  "",
  ...Array.from("ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ"),
];
/** Finals typed as two consonants, and the two. */
const DOUBLE_JONG: Partial<Record<string, [string, string]>> = {
  ㄳ: ["ㄱ", "ㅅ"],
  ㄵ: ["ㄴ", "ㅈ"],
  ㄶ: ["ㄴ", "ㅎ"],
  ㄺ: ["ㄹ", "ㄱ"],
  ㄻ: ["ㄹ", "ㅁ"],
  ㄼ: ["ㄹ", "ㅂ"],
  ㄽ: ["ㄹ", "ㅅ"],
  ㄾ: ["ㄹ", "ㅌ"],
  ㄿ: ["ㄹ", "ㅍ"],
  ㅀ: ["ㄹ", "ㅎ"],
  ㅄ: ["ㅂ", "ㅅ"],
};
/** Vowels typed as two keys, and the vowel the first key gives (ㅘ is ㅗ then ㅏ). */
const DOUBLE_JUNG: Partial<Record<number, number>> = {
  9: 8,
  10: 8,
  11: 8,
  14: 13,
  15: 13,
  16: 13,
  19: 18,
};

const syllable = (cho: number, jung: number, jong = 0) =>
  String.fromCharCode(FIRST + (cho * 21 + jung) * 28 + jong);

/**
 * What the composition shows after each key of one syllable: its initial
 * consonant alone, then with each key of its vowel, then with each consonant
 * of its final. A doubled initial (ㄲ) is one key, with Shift.
 */
function syllableSteps(ch: string): string[] {
  const code = ch.charCodeAt(0) - FIRST;
  const cho = Math.floor(code / 588);
  const jung = Math.floor(code / 28) % 21;
  const jong = code % 28;
  const steps = [CHO[cho]];
  const firstKey = DOUBLE_JUNG[jung];

  if (firstKey != null) {
    steps.push(syllable(cho, firstKey));
  }

  steps.push(syllable(cho, jung));
  const pair = DOUBLE_JONG[JONG[jong]];

  if (pair) {
    steps.push(syllable(cho, jung, JONG.indexOf(pair[0])));
  }

  if (jong) {
    steps.push(syllable(cho, jung, jong));
  }

  return steps;
}

/**
 * The final `prev` (a syllable's offset from 가) has once `consonant` joins
 * it: as its final when it has none, or as a double final's second consonant
 * (갈 + ㄱ is 갉). Null when the consonant can't join it.
 */
function joinedFinal(prev: number, consonant: string): number | null {
  const final = JONG[prev % 28];

  if (!final) {
    return JONG.includes(consonant) ? JONG.indexOf(consonant) : null;
  }

  const double = Object.entries(DOUBLE_JONG).find(
    ([, pair]) => pair?.[0] === final && pair[1] === consonant,
  );

  return double ? JONG.indexOf(double[0]) : null;
}

/**
 * The input method's calls for typing `word` (Hangul syllables only) and then
 * Space. A syllable's initial consonant first joins the syllable before it as
 * its final, or as the second consonant of a double final, wherever it can,
 * and moves on when the vowel comes, as the input method does.
 */
export function macKoreanCalls(word: string): ImeCall[] {
  const calls: ImeCall[] = [];
  let marked = "";
  const mark = (text: string) => {
    calls.push({ mark: text });
    marked = text;
  };
  const commit = () => {
    calls.push({ commit: marked });
    marked = "";
  };

  for (const ch of word) {
    const [initial, ...rest] = syllableSteps(ch);
    const code = marked.charCodeAt(0) - FIRST;
    const prev = marked && code >= 0 ? code : null;
    const joined = prev == null ? null : joinedFinal(prev, initial);

    if (prev != null && joined != null) {
      // The consonant joins the syllable's final for now; the vowel takes it
      // back, so the syllable is marked without it and committed.
      mark(String.fromCharCode(FIRST + prev - (prev % 28) + joined));
      mark(String.fromCharCode(FIRST + prev));
      commit();
      mark(rest[0]);
      rest.shift();
    } else {
      if (marked) {
        mark(marked);
        commit();
      }

      mark(initial);
    }

    for (const shown of rest) {
      mark(shown);
    }
  }

  // Space joins the syllable and is committed with it.
  mark(`${marked} `);
  commit();

  return calls;
}

/** Makes `calls` in the page's focused field, through Chromium's input method handling (Chromium only). */
export async function replayIme(page: Page, calls: ImeCall[]) {
  const cdp = await page.context().newCDPSession(page);

  for (const call of calls) {
    if ("mark" in call) {
      await cdp.send("Input.imeSetComposition", {
        text: call.mark,
        selectionStart: call.mark.length,
        selectionEnd: call.mark.length,
      });
    } else {
      await cdp.send("Input.insertText", { text: call.commit });
    }
  }

  await cdp.detach();
}
