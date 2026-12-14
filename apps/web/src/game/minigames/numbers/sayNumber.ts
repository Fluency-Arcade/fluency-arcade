import type {
  NumberPrompt,
  SayNumber,
} from "@fluency-arcade/core/game/minigames/numbers/numberPrompts";

/**
 * How Numbers says its prompts in a language: the browser's own date and time
 * formatting, nothing hand-written (ADR 0029). A time is hour and minute
 * (오후 3:45, 15:45); a date is month and day of `year` (12월 14일, 14 de
 * diciembre). Core can't do this: Hermes lacks parts of `Intl`.
 */
export function numberSayer(code: string, year: number): SayNumber {
  const clock = new Intl.DateTimeFormat(code, {
    hour: "numeric",
    minute: "numeric",
  });
  const day = new Intl.DateTimeFormat(code, { month: "long", day: "numeric" });
  const { hourCycle } = clock.resolvedOptions();
  const twelveHour = hourCycle === "h11" || hourCycle === "h12";

  return (prompt: NumberPrompt) =>
    prompt.kind === "time"
      ? {
          text: clock.format(new Date(year, 0, 1, prompt.hour, prompt.minute)),
          twelveHour,
        }
      : {
          text: day.format(new Date(year, prompt.month - 1, prompt.day)),
          twelveHour: false,
        };
}
