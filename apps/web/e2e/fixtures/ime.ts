import type { Page } from "@playwright/test";

/** Hangul's leading consonants, in syllable order, as a keyboard shows them on their own. */
const LEADS = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
const FIRST = 0xac00;
const VOWELS = 21;
const TAILS = 28;

/**
 * What a Korean keyboard shows as it composes a syllable, key by key: the
 * consonant alone, then with its vowel, then whole (한: ㅎ, 하, 한).
 */
export function composing(syllable: string): string[] {
  const code = syllable.codePointAt(0) ?? 0;
  const index = code - FIRST;

  if (index < 0 || index >= LEADS.length * VOWELS * TAILS) {
    return [syllable];
  }

  const lead = Math.floor(index / (VOWELS * TAILS));
  const open = String.fromCodePoint(code - (index % TAILS));
  const steps = [LEADS.charAt(lead), open, syllable];

  return steps.filter((s, i) => s !== steps[i - 1]);
}

/**
 * Types `word` the way a Korean input method does, through Chromium's own
 * IME path: each syllable is composed key by key, then committed. Chromium
 * only; WebKit has no such protocol.
 */
export async function typeWithIme(page: Page, word: string) {
  const cdp = await page.context().newCDPSession(page);

  for (const syllable of word) {
    for (const text of composing(syllable)) {
      await cdp.send("Input.imeSetComposition", {
        text,
        selectionStart: text.length,
        selectionEnd: text.length,
      });
    }

    // A committed syllable, as the next key (or Space) commits it.
    await cdp.send("Input.insertText", { text: syllable });
  }

  await cdp.detach();
}
