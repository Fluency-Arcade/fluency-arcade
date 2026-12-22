import { isCount, isRecord } from "../../lib/jsonGuards.ts";
import { type Label, LABELS } from "../wordbook/itemLabel.ts";
import type { BreakdownRow, RowKey } from "./breakdown.ts";
import { isShare, seriesFromJson } from "./progressJson.ts";

const labelOf = (v: unknown): Label | null =>
  LABELS.find((l) => l === v) ?? null;

function weekFromJson(v: unknown): BreakdownRow["week"] | undefined {
  if (v === null) {
    return null;
  }

  return isRecord(v) &&
    isCount(v.solidChange) &&
    isShare(v.right) &&
    isShare(v.before)
    ? { solidChange: v.solidChange, right: v.right, before: v.before }
    : undefined;
}

function labelFromJson(v: unknown): BreakdownRow["label"] | undefined {
  if (v === null) {
    return null;
  }

  const now = isRecord(v) ? labelOf(v.now) : null;
  const was = isRecord(v) && v.was !== null ? labelOf(v.was) : null;

  return now && isRecord(v) && (v.was === null || was)
    ? { now, was }
    : undefined;
}

/** One row from JSON as `key`'s; undefined when it doesn't read. */
function rowFromJson(v: Record<string, unknown>, key: RowKey) {
  const series = v.series === null ? null : seriesFromJson(v.series);
  const week = weekFromJson(v.week);
  const label = labelFromJson(v.label);

  return (v.series !== null && !series) ||
    week === undefined ||
    label === undefined ||
    (v.words !== null && !isCount(v.words))
    ? undefined
    : { ...key, series, week, words: v.words, label };
}

/** A row the server didn't send: never played. */
const unplayed = (key: RowKey): BreakdownRow => ({
  ...key,
  series: null,
  week: null,
  words: null,
  label: null,
});

/**
 * The breakdown route's answer (#1055): the web's `readBreakdown` rows for
 * the breakdown whose rows are `keys` (`rowKeys`), its days back as dates.
 * Each row is found by its key, so an installed app reads a server whose
 * list has grown or changed order (architecture-and-data.md): rows it
 * doesn't know are left out, and one the server didn't send reads as never
 * played. Null when the answer, or one of its rows the app knows, doesn't
 * read.
 */
export function breakdownFromJson(
  v: unknown,
  keys: readonly RowKey[],
): BreakdownRow[] | null {
  if (!Array.isArray(v)) {
    return null;
  }

  const sent = v.filter(isRecord);
  const rows = keys.map((key) => {
    const row = sent.find((r) => r.by === key.by && r.key === key.key);

    return row ? rowFromJson(row, key) : unplayed(key);
  });

  return rows.every((r) => r !== undefined) ? rows : null;
}
