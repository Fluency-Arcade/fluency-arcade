import type { SpellablePrompt } from "@fluency-arcade/core/game/minigames/numbers/spelling";
import { spellNumber } from "@fluency-arcade/core/packs/es-en/numberWords";
import type { Page } from "@playwright/test";

/** What the fake voice said last (the guest fixture keeps it in `window.e2eSpoken`). */
export const lastSaid = (page: Page) =>
  page.evaluate(() =>
    "e2eSpoken" in window && Array.isArray(window.e2eSpoken)
      ? String(window.e2eSpoken.at(-1))
      : "",
  );

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Every prompt Spanish writes out (#880), by its words, with the digits
 * the boxes show for it: a time, a date day then month, a sum's result and
 * a price's amount.
 */
function spanishDigits(): Map<string, string> {
  const spell = (prompt: SpellablePrompt) => spellNumber(prompt).text;
  const digits = new Map<string, string>();

  for (let hour = 0; hour < 24; hour++) {
    for (let minute = 0; minute < 60; minute++) {
      digits.set(
        spell({ kind: "time", hour, minute }),
        // As the boxes show it: 0:05 is 12:05 on the 12-hour clock, any other time as on the 24-hour one.
        pad(hour === 0 ? 12 : hour) + pad(minute),
      );
    }
  }

  for (let month = 1; month <= 12; month++) {
    for (let day = 1; day <= 31; day++) {
      digits.set(spell({ kind: "date", month, day }), pad(day) + pad(month));
    }
  }

  for (let a = 1; a <= 100; a++) {
    for (let b = 1; b <= 100; b++) {
      digits.set(spell({ kind: "sum", a, opWord: "más", b }), String(a + b));
      digits.set(spell({ kind: "sum", a, opWord: "menos", b }), String(a - b));
    }

    digits.set(spell({ kind: "price", amount: a, currency: "EUR" }), String(a));
  }

  return digits;
}

const SPANISH = spanishDigits();

/**
 * The digits of the prompt said last: Spanish writes each prompt out in
 * words (las tres y cuarenta y cinco de la tarde, 1545); a pack heard only
 * says a time 15:45.
 */
export async function numberDigits(page: Page): Promise<string> {
  const said = await lastSaid(page);
  const spanish = SPANISH.get(said);

  if (spanish) {
    return spanish;
  }

  const time = /^(\d+):(\d\d)$/.exec(said);

  if (!time) {
    throw new Error(`No digits for the prompt said: ${said}`);
  }

  return pad(Number(time[1])) + time[2];
}
