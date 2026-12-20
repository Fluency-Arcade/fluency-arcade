import type { DueForecast } from "@fluency-arcade/core/features/wordbook/dueForecast";
import {
  type DueNow,
  dueNow,
} from "@fluency-arcade/core/features/wordbook/dueToday";
import type { Label } from "@fluency-arcade/core/features/wordbook/itemLabel";
import type {
  GroupedEntry,
  WordbookBoards,
} from "@fluency-arcade/core/features/wordbook/wordbook";

import { FocusBoard } from "./FocusBoard";
import { ProgressBoard } from "./ProgressBoard";

import b from "./boards.module.css";

/** DUE TODAY's numbers: every DUE item, or the matches' while the search or a filter is on; null while they load. */
const dueNowOf = (
  boards: WordbookBoards,
  forecast: DueForecast | null,
  matches: GroupedEntry[] | null,
): DueNow | null =>
  forecast && boards.today && dueNow(boards.today.due, forecast, matches);

/**
 * FOCUS TODAY and PROGRESS over the list (round 52, option A): side by side
 * on a desktop, PROGRESS on the left as the board draws them; stacked on a
 * phone or tablet, FOCUS TODAY first, as it is first to read.
 */
export function Boards({
  counts,
  countHref,
  forecast,
  matches,
  boards,
}: {
  /** Every item's label counts, both kinds. */
  counts: Record<Label, number>;
  /** Where PROGRESS's count for a label leads. */
  countHref: (label: Label) => string | null;
  /** DUE now and due tomorrow, following the search and filters; null while they load. */
  forecast: DueForecast | null;
  /** The rows the search and filters match; null when neither is on. */
  matches: GroupedEntry[] | null;
  boards: WordbookBoards;
}) {
  return (
    <div className={b.band}>
      <FocusBoard
        today={boards.today}
        due={dueNowOf(boards, forecast, matches)}
      />
      <ProgressBoard
        counts={counts}
        countHref={countHref}
        tomorrow={forecast?.tomorrow ?? null}
        weeks={boards.weeks}
      />
    </div>
  );
}
