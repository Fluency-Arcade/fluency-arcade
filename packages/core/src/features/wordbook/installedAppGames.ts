import { type WhereLine, whereLines } from "./whereLines.ts";
import type { StatsAnswer } from "./wordHistory.ts";

/** Latest answers the installed app's BY GAME dot charts show, across its games. */
const STRIP_ANSWERS = 20;

/**
 * The BY GAME rows the word stats route still sends as `games` for the app
 * builds already installed, which need them to open a Wordbook row (#1049):
 * every game and direction the item was answered in, most answers first
 * (`whereLines`, whose weak spot trips the player up), each with its own
 * answers from the item's latest ones, oldest first. The app from #1049 on
 * and the web read `lanes` instead.
 */
export function installedAppGames(
  answersNewestFirst: readonly StatsAnswer[],
): (WhereLine & { weak: boolean; strip: StatsAnswer[] })[] {
  const { lines, weak } = whereLines(answersNewestFirst);
  const strip = answersNewestFirst.slice(0, STRIP_ANSWERS).reverse();

  return lines.map((line) => ({
    ...line,
    weak: line === weak,
    strip: strip.flatMap(({ at, minigame, direction, outcome, answerMs }) =>
      minigame === line.minigame && direction === line.direction
        ? [{ at, minigame, direction, outcome, answerMs }]
        : [],
    ),
  }));
}
