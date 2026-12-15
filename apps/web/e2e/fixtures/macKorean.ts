import type { Locator } from "@playwright/test";

/**
 * Korean typed with the Mac's Korean 2-Set input method in Chromium, replayed
 * as the events that input method gives (recorded on a Mac in Chromium, #843).
 * Chrome's DevTools IME commands commit Android-style, so they can't stand in
 * for it. The order, per key:
 *
 * - A jamo that changes the syllable being composed: keydown (229, composing),
 *   compositionupdate, beforeinput and input (insertCompositionText, composing).
 * - A jamo that starts the next syllable: the syllable being composed is
 *   updated once more (losing a final consonant the next syllable takes) and
 *   ends (compositionend), then the next one starts (compositionstart,
 *   compositionupdate, input), all in the same task.
 * - Space while composing: the space joins the composition (compositionupdate
 *   and input with "국 "), then compositionend with "국 ". No input follows.
 */

/** One event of a replay: a key, or a composition step with the text it composes. */
export type ImeStep =
  | { type: "keydown" | "keyup"; key: string; keyCode: number }
  | {
      type: "compositionstart" | "compositionupdate" | "compositionend";
      data: string;
    }
  | { type: "input"; data: string };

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

const key = (type: "keydown" | "keyup", keyCode = 229): ImeStep => ({
  type,
  key: keyCode === 32 ? " " : "Process",
  keyCode,
});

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
 * The events for typing `word` (Hangul syllables only) and then Space, as
 * the Mac's 2-Set input method gives them in Chromium. A syllable's initial
 * consonant first joins the syllable before it as its final, or as the second
 * consonant of a double final, wherever it can, and moves on when the vowel
 * comes, as the input method does.
 */
export function macKoreanSteps(word: string): ImeStep[] {
  const steps: ImeStep[] = [];
  let composing = "";
  const update = (data: string) => {
    steps.push({ type: "compositionupdate", data }, { type: "input", data });
    composing = data;
  };
  const end = () => {
    steps.push({ type: "compositionend", data: composing });
    composing = "";
  };

  for (const ch of word) {
    const [initial, ...rest] = syllableSteps(ch);
    const code = composing.charCodeAt(0) - FIRST;
    const prev = composing && code >= 0 ? code : null;
    const joined = prev == null ? null : joinedFinal(prev, initial);

    steps.push(key("keydown"));

    if (prev != null && joined != null) {
      // The consonant joins the syllable's final for now.
      update(String.fromCharCode(FIRST + prev - (prev % 28) + joined));
      steps.push(key("keyup", 0));
      steps.push(key("keydown"));
      // The vowel takes it back: the syllable is updated without it and ends.
      update(String.fromCharCode(FIRST + prev));
      end();
      steps.push({ type: "compositionstart", data: "" });
      update(rest[0]);
      rest.shift();
    } else {
      if (composing) {
        update(composing);
        end();
      }

      steps.push({ type: "compositionstart", data: "" });
      update(initial);
    }

    steps.push(key("keyup", 0));

    for (const shown of rest) {
      steps.push(key("keydown"));
      update(shown);
      steps.push(key("keyup", 0));
    }
  }

  // Space joins the composition, which ends with it.
  steps.push(key("keydown"));
  update(`${composing} `);
  end();
  steps.push(key("keyup", 32));

  return steps;
}

/**
 * Plays `steps` into the input as Chromium would: each input event replaces
 * the text being composed (from where the caret was at compositionstart) with
 * the step's text before it fires, and the page's handlers run in between.
 * The input method owns the field while a syllable is composing, so it throws
 * if a handler rewrites the field or moves the caret then: on the Mac that
 * breaks the syllable.
 */
export async function replayIme(input: Locator, steps: ImeStep[]) {
  const fault = await input.evaluate((el: HTMLInputElement, all: ImeStep[]) => {
    let from = 0;
    let to = 0;
    let composing = false;
    // The field as the input method last left it, while composing.
    let left: string | null = null;
    const check = (step: ImeStep) =>
      left != null &&
      (el.value !== left || el.selectionStart !== to || el.selectionEnd !== to)
        ? `${step.type} ${JSON.stringify("data" in step ? step.data : "")}: the field was ${JSON.stringify(el.value)} (caret ${el.selectionStart}), not ${JSON.stringify(left)} (caret ${to})`
        : null;

    for (const step of all) {
      if ("keyCode" in step) {
        const e = new KeyboardEvent(step.type, {
          key: step.key,
          bubbles: true,
          cancelable: true,
          isComposing: composing || step.keyCode === 229,
        });

        Object.defineProperty(e, "keyCode", { value: step.keyCode });
        el.dispatchEvent(e);
      } else if (step.type === "input") {
        el.dispatchEvent(
          new InputEvent("beforeinput", {
            data: step.data,
            inputType: "insertCompositionText",
            isComposing: true,
            bubbles: true,
            cancelable: true,
          }),
        );
        el.value = el.value.slice(0, from) + step.data + el.value.slice(to);
        to = from + step.data.length;
        el.setSelectionRange(to, to);
        left = el.value;
        el.dispatchEvent(
          new InputEvent("input", {
            data: step.data,
            inputType: "insertCompositionText",
            isComposing: true,
            bubbles: true,
          }),
        );
      } else {
        if (step.type === "compositionstart") {
          from = el.selectionStart ?? el.value.length;
          to = from;
          composing = true;
        }

        if (step.type === "compositionend") {
          composing = false;
          left = null;
        }

        el.dispatchEvent(
          new CompositionEvent(step.type, { data: step.data, bubbles: true }),
        );
      }

      const after = check(step);

      if (after) {
        return after;
      }
    }

    return null;
  }, steps);

  if (fault) {
    throw new Error(`The page changed the field mid-composition, at ${fault}`);
  }
}
