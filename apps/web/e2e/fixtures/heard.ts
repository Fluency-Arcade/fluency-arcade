import type { Page } from "@playwright/test";

/** What the fake voice said last (the guest fixture keeps it in `window.e2eSpoken`). */
export const lastSaid = (page: Page) =>
  page.evaluate(() =>
    "e2eSpoken" in window && Array.isArray(window.e2eSpoken)
      ? String(window.e2eSpoken.at(-1))
      : "",
  );

/**
 * The digits of the prompt said last: Spanish says a time 15:45, a date
 * "14 de diciembre", typed day then month, 1412, a sum "7 más 5" or
 * "12 menos 5", and a price "45 €".
 */
export async function numberDigits(page: Page): Promise<string> {
  const said = await lastSaid(page);
  const pad = (n: number) => String(n).padStart(2, "0");
  const time = /^(\d+):(\d\d)$/.exec(said);

  if (time) {
    return pad(Number(time[1])) + time[2];
  }

  const sum = /^(\d+) (más|menos) (\d+)$/.exec(said);

  if (sum) {
    const [, a, op, b] = sum;

    return String(Number(a) + (op === "más" ? 1 : -1) * Number(b));
  }

  if (said.endsWith("€")) {
    return said.replace(/\D/g, "");
  }

  const months = Array.from({ length: 12 }, (_, i) =>
    new Intl.DateTimeFormat("es", { month: "long" }).format(
      new Date(2026, i, 1),
    ),
  );
  const [day, , month] = said.split(" ");

  return pad(Number(day)) + pad(months.indexOf(month) + 1);
}
