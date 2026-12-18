/**
 * A Numbers prompt's answer in digits, as typed and as its boxes show it.
 * Relative imports keep it loadable by `node --test`.
 */
import type { NumberPrompt } from "./numberPrompts.ts";

const pad = (n: number) => String(n).padStart(2, "0");

/** The one right answer to a sum, a price or a count. */
function oneAnswer(
  prompt: Exclude<NumberPrompt, { kind: "time" | "date" }>,
): string {
  switch (prompt.kind) {
    case "sum":
      return String(
        prompt.op === "plus" ? prompt.a + prompt.b : prompt.a - prompt.b,
      );
    case "price":
      return String(prompt.amount);
    case "count":
      return String(prompt.count);
  }
}

/** The answer shown first, then any other right answer, once each. */
const answers = (digits: string, other: string) => ({
  digits,
  accepted: digits === other ? [digits] : [digits, other],
});

/**
 * A prompt's answer in digits: `digits` as the boxes show it once the round
 * is over, and every answer that is right. A time takes the hour on either
 * clock: 오후 3:45 is 1545 or 0345, midnight 12 or 00. It shows on the clock
 * it is said on, except that an afternoon hour said on the 12-hour clock
 * shows on the 24-hour one, so it reads as pm: 15:45, not 03:45. A date
 * shows day then month and is right in either order, since the prompt says
 * which is which: 4 December is 0412 or 1204. A sum is its result, a price
 * its amount and a count how many, with no leading zeros.
 */
export function numberAnswer(
  prompt: NumberPrompt,
  twelveHour: boolean,
): { digits: string; accepted: string[] } {
  if (prompt.kind === "date") {
    return answers(
      pad(prompt.day) + pad(prompt.month),
      pad(prompt.month) + pad(prompt.day),
    );
  }

  if (prompt.kind !== "time") {
    const digits = oneAnswer(prompt);

    return { digits, accepted: [digits] };
  }

  const { hour, minute } = prompt;
  const h12 = pad(((hour + 11) % 12) + 1) + pad(minute);
  const h24 = pad(hour) + pad(minute);

  return twelveHour && hour < 12 ? answers(h12, h24) : answers(h24, h12);
}
